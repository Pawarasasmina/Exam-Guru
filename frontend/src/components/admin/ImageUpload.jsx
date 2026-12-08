import { useEffect, useId, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, errorMessage } from "../../services/api";
import { Button } from "../ui/Button";
import { cropBounds } from "../../features/examination/imageCrop";
import "./image-upload.css";

export default function ImageUpload({
  label,
  value = "",
  onChange,
  cover = false,
  disabled = false,
  onBusyChange,
  allowLibrary = true,
}) {
  const { i18n } = useTranslation();
  const si = i18n.language === "si";
  const t = (en, sinhala) => (si ? sinhala : en);
  const input = useRef(null);
  const dialog = useRef(null);
  const libraryDialog = useRef(null);
  const preview = useRef(null);
  const operation = useRef(false);
  const latestChange = useRef(onChange);
  const request = useRef(null);
  const id = useId();
  const client = useQueryClient();
  const [source, setSource] = useState(null);
  const [ratio, setRatio] = useState(cover ? "wide" : "original");
  const [zoom, setZoom] = useState(1);
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryPage, setLibraryPage] = useState(1);
  const library = useQuery({
    queryKey: ["media-library", "picker", libraryPage],
    enabled: libraryOpen,
    queryFn: async () =>
      (
        await api.get("/admin/media", {
          params: { page: libraryPage, limit: 12 },
        })
      ).data,
  });
  function closeLibrary() {
    libraryDialog.current.close();
    setLibraryOpen(false);
  }
  useEffect(() => {
    latestChange.current = onChange;
  }, [onChange]);
  useEffect(
    () => () => {
      request.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (!source) return;
    dialog.current.showModal();
    return () => URL.revokeObjectURL(source.url);
  }, [source]);
  const aspect =
    ratio === "wide"
      ? 16 / 9
      : ratio === "square"
        ? 1
        : source
          ? source.width / source.height
          : 1;
  useEffect(() => {
    if (!source || !preview.current) return;
    const image = new Image();
    image.onload = () => {
      const canvas = preview.current;
      if (!canvas) return;
      const crop = cropBounds(source.width, source.height, aspect, zoom, x, y);
      const scale = Math.min(640 / crop.width, 400 / crop.height);
      canvas.width = Math.max(1, Math.round(crop.width * scale));
      canvas.height = Math.max(1, Math.round(crop.height * scale));
      canvas
        .getContext("2d")
        .drawImage(
          image,
          crop.x,
          crop.y,
          crop.width,
          crop.height,
          0,
          0,
          canvas.width,
          canvas.height,
        );
    };
    image.src = source.url;
    return () => {
      image.onload = null;
    };
  }, [source, aspect, zoom, x, y]);
  async function choose(file) {
    if (!file) return;
    setError("");
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError(
        t(
          "Choose a PNG, JPEG or WebP image up to 5 MB.",
          "MB 5 දක්වා PNG, JPEG හෝ WebP රූපයක් තෝරන්න.",
        ),
      );
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      if (
        !image.naturalWidth ||
        image.naturalWidth * image.naturalHeight > 40000000
      ) {
        URL.revokeObjectURL(url);
        setError(
          t(
            "Choose an image smaller than 40 megapixels.",
            "මෙගාපික්සල් 40ට අඩු රූපයක් තෝරන්න.",
          ),
        );
        return;
      }
      setRatio(cover ? "wide" : "original");
      setZoom(1);
      setX(50);
      setY(50);
      setSource({
        url,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      setError(t("This image could not be opened.", "මෙම රූපය විවෘත කළ නොහැක."));
    };
    image.src = url;
  }
  function close() {
    if (operation.current) return;
    dialog.current.close();
    setSource(null);
    input.current?.focus();
  }
  async function upload() {
    if (!source || operation.current) return;
    operation.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError("");
    try {
      const image = new Image();
      image.src = source.url;
      await image.decode();
      const crop = cropBounds(source.width, source.height, aspect, zoom, x, y);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1800 / Math.max(crop.width, crop.height));
      canvas.width = Math.max(1, Math.round(crop.width * scale));
      canvas.height = Math.max(1, Math.round(crop.height * scale));
      canvas
        .getContext("2d")
        .drawImage(
          image,
          crop.x,
          crop.y,
          crop.width,
          crop.height,
          0,
          0,
          canvas.width,
          canvas.height,
        );
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob || blob.size > 5 * 1024 * 1024) throw new Error("image-size");
      const data = new FormData();
      data.append("image", blob, "cropped-image.png");
      request.current = new AbortController();
      const response = await api.post("/admin/media", data, {
        timeout: 45000,
        signal: request.current.signal,
      });
      latestChange.current(response.data.item.url);
      client.invalidateQueries({ queryKey: ["media-library"] });
      dialog.current.close();
      setSource(null);
    } catch (failure) {
      if (failure.code === "ERR_CANCELED") return;
      setError(
        failure.message === "image-size"
          ? t(
              "The cropped image is too large. Choose a smaller image.",
              "කැපූ රූපය විශාල වැඩියි. කුඩා රූපයක් තෝරන්න.",
            )
          : errorMessage(failure),
      );
    } finally {
      operation.current = false;
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  return (
    <section className="image-upload" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="image-upload-label">
        {label}
      </p>
      {value && (
        <img
          className={
            cover ? "image-upload-current cover" : "image-upload-current"
          }
          src={value}
          alt={label}
        />
      )}
      <div className="image-upload-actions">
        <Button
          type="button"
          variant="secondary"
          disabled={disabled || busy}
          onClick={() => input.current.click()}
        >
          {value
            ? t("Replace image", "රූපය වෙනස් කරන්න")
            : t("Upload image", "රූපයක් එක් කරන්න")}
        </Button>
        {allowLibrary && (
          <Button
            type="button"
            variant="secondary"
            disabled={disabled || busy}
            onClick={() => {
              setLibraryOpen(true);
              libraryDialog.current.showModal();
            }}
          >
            {t("Choose from library", "ගබඩාවෙන් තෝරන්න")}
          </Button>
        )}
        {value && (
          <Button
            type="button"
            variant="secondary"
            disabled={disabled || busy}
            onClick={() => onChange("")}
          >
            {t("Remove image", "රූපය ඉවත් කරන්න")}
          </Button>
        )}
      </div>
      <input
        ref={input}
        aria-label={`${label} — ${t("choose from device", "උපාංගයෙන් තෝරන්න")}`}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        disabled={disabled || busy}
        hidden
        onChange={(event) => {
          choose(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <p className="field-hint">
        {t(
          "Choose from your device. PNG, JPEG or WebP · up to 5 MB.",
          "උපාංගයෙන් තෝරන්න. PNG, JPEG හෝ WebP · MB 5 දක්වා.",
        )}
      </p>
      {!source && error && (
        <p role="alert" className="error-box">
          {error}
        </p>
      )}
      <dialog
        ref={libraryDialog}
        className="image-crop-dialog"
        aria-labelledby={`${id}-library-title`}
        onCancel={(event) => {
          event.preventDefault();
          closeLibrary();
        }}
      >
        <h2 id={`${id}-library-title`}>{t("Choose an image", "රූපයක් තෝරන්න")}</h2>
        {library.isPending ? (
          <p role="status">{t("Loading images…", "රූප පූරණය කරමින්…")}</p>
        ) : library.isError ? (
          <p role="alert" className="error-box">
            {errorMessage(library.error)}
          </p>
        ) : (
          <>
            <div className="image-library-picker">
              {library.data.items.map((item) => (
                <button
                  type="button"
                  key={item._id}
                  onClick={() => {
                    onChange(item.url);
                    closeLibrary();
                  }}
                  aria-label={t(
                    `Use image ${item.width} × ${item.height}`,
                    `රූපය භාවිත කරන්න ${item.width} × ${item.height}`,
                  )}
                >
                  <img src={item.url} alt="" loading="lazy" />
                  <span>
                    {item.width} × {item.height}
                  </span>
                </button>
              ))}
            </div>
            {!library.data.items.length && (
              <p>
                {t(
                  "No images yet. Upload one from your device.",
                  "තවම රූප නැත. උපාංගයෙන් රූපයක් එක් කරන්න.",
                )}
              </p>
            )}
            <div className="image-upload-actions">
              <Button
                type="button"
                variant="secondary"
                disabled={libraryPage <= 1}
                onClick={() => setLibraryPage((page) => page - 1)}
              >
                {t("Previous", "පෙර")}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={libraryPage >= library.data.pages}
                onClick={() => setLibraryPage((page) => page + 1)}
              >
                {t("Next", "ඊළඟ")}
              </Button>
            </div>
          </>
        )}
        <Button type="button" variant="secondary" onClick={closeLibrary}>
          {t("Cancel", "අවලංගු කරන්න")}
        </Button>
      </dialog>
      <dialog
        ref={dialog}
        className="image-crop-dialog"
        aria-labelledby={`${id}-title`}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && event.target.tagName === "INPUT")
            event.preventDefault();
        }}
      >
        <h2 id={`${id}-title`}>{t("Crop image", "රූපය කපන්න")}</h2>
        <p>
          {t(
            "Adjust the crop, then upload. Your current image stays until upload succeeds.",
            "රූපය සකසා එක් කරන්න. සාර්ථක වන තෙක් පවතින රූපය වෙනස් නොවේ.",
          )}
        </p>
        <canvas ref={preview} aria-label={t("Crop preview", "කැපීමේ පෙරදසුන")} />
        <label>
          {t("Image shape", "රූපයේ හැඩය")}
          <select
            disabled={busy}
            value={ratio}
            onChange={(e) => {
              setRatio(e.target.value);
              setZoom(1);
            }}
          >
            <option value="wide">
              {t("Wide cover (16:9)", "පුළුල් කවරය (16:9)")}
            </option>
            <option value="original">
              {t("Original proportions", "මුල් අනුපාතය")}
            </option>
            <option value="square">
              {t("Square (1:1)", "සමචතුරස්‍රය (1:1)")}
            </option>
          </select>
        </label>
        {[
          ["Zoom", "විශාලනය", zoom, setZoom, 1, 3, 0.05],
          ["Horizontal position", "තිරස් පිහිටීම", x, setX, 0, 100, 1],
          ["Vertical position", "සිරස් පිහිටීම", y, setY, 0, 100, 1],
        ].map(([en, sinhala, val, setter, min, max, step]) => (
          <label key={en}>
            {t(en, sinhala)}
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={val}
              disabled={busy}
              onChange={(e) => setter(Number(e.target.value))}
            />
          </label>
        ))}
        {error && (
          <p className="error-box" role="alert">
            {error}
          </p>
        )}
        {busy && <p role="status">{t("Uploading image…", "රූපය එක් කරමින්…")}</p>}
        <div className="image-upload-actions">
          <Button type="button" disabled={busy} onClick={upload}>
            {t("Crop & upload", "කපා එක් කරන්න")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={close}
          >
            {t("Cancel", "අවලංගු කරන්න")}
          </Button>
        </div>
      </dialog>
    </section>
  );
}
