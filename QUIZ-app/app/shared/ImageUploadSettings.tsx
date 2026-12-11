"use client";

import { useRef, useState } from "react";

export type ImageFormat = {
  size: "Small" | "Medium" | "Large";
  fit: "contain" | "cover";
};
export const defaultImageFormat: ImageFormat = { size: "Medium", fit: "cover" };

type Props = {
  value: string;
  onChange: (v: string) => void;
  format?: ImageFormat;
  onFormat?: (v: ImageFormat) => void;
  showText?: boolean;
  onShowText?: (v: boolean) => void;
  compact?: boolean;
};

export default function ImageUploadSettings({ value, onChange, format = defaultImageFormat, onFormat, showText = true, onShowText, compact = false }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function upload(file?: File) {
    if (!file || busy) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type) || file.size > 500000) {
      setError("Choose a JPG, PNG, WEBP or GIF image up to 500 KB.");
      return;
    }
    const reader = new FileReader();
    setBusy(true);
    reader.onload = () => onChange(String(reader.result));
    reader.onerror = () => setError("Image could not be read.");
    reader.onloadend = () => setBusy(false);
    reader.readAsDataURL(file);
  }
  return <div className="edu-image-settings">
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" style={{display:"none"}} onChange={e => { upload(e.target.files?.[0]); e.target.value = ""; }} />
    <div className="edu-picture-panel">
      <div className="edu-picture-preview">
        {value ? <img src={value} alt="Picture preview" /> : <div className="edu-placeholder" style={{minHeight:compact?90:120}}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-6 4 4 3-3 5 5"/></svg>
          <strong>Picture preview</strong><small>No picture uploaded</small>
        </div>}
      </div>
      <div className="edu-picture-actions">
        <strong style={{color:value?"#15803d":undefined}}>{value?"✓ Picture ready":"Add your picture"}</strong>
        <button type="button" className="edu-upload" disabled={busy} onClick={()=>input.current?.click()}>{busy?"Uploading…":value?"Change picture":"＋ Upload picture"}</button>
        {value && <button type="button" className="edu-remove" disabled={busy} onClick={()=>{onChange("");setError("");}}>Remove picture</button>}
        <small>Max 500 KB · Original proportions preserved</small>
      </div>
    </div>
    {value && onFormat && <div className="edu-format">
      <label>Image Size <select value={format.size} onChange={e=>onFormat({...format,size:e.target.value as ImageFormat["size"]})}><option>Small</option><option>Medium</option><option>Large</option></select></label>
      <label>Image Fit <select value={format.fit} onChange={e=>onFormat({...format,fit:e.target.value as ImageFormat["fit"]})}><option value="contain">Fit</option><option value="cover">Fill</option></select></label>
    </div>}
    {value && onShowText && <label className="edu-show-text"><input type="checkbox" checked={showText} onChange={e=>onShowText(e.target.checked)}/> Show text in Pupil View</label>}
    {error && <p role="alert" style={{color:"#b91c1c",fontSize:12}}>{error}</p>}
    <style jsx>{`
      .edu-image-settings{width:100%;min-width:0;margin-top:12px;font-family:Arial,sans-serif;box-sizing:border-box}
      .edu-picture-panel{display:flex;flex-wrap:wrap;align-items:center;gap:12px;background:#f3edff;border:1px solid #b69be9;border-radius:12px;padding:12px;box-sizing:border-box}
      .edu-picture-preview{flex:1 1 100px;min-width:0;display:flex;justify-content:center;align-items:center}
      .edu-picture-preview img{display:block;width:auto;height:auto;max-width:100%;max-height:180px;object-fit:contain;margin:0;border:1px dashed #a88bcf;border-radius:8px;box-sizing:border-box}
      .edu-placeholder{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;width:100%;border:1px dashed #a88bcf;border-radius:8px;background:white;color:#70569c;font-size:12px;box-sizing:border-box}
      .edu-picture-actions{flex:1 1 120px;min-width:0;display:flex;flex-direction:column;gap:6px;color:#59378e;font-size:13px}
      .edu-picture-actions small{font-size:11px;line-height:1.4}
      .edu-picture-actions button{width:100%;border-radius:8px;padding:9px 12px;font-size:12px;cursor:pointer;box-sizing:border-box}
      .edu-picture-actions .edu-upload{background:#713dd8;color:white;border:1px solid #713dd8}
      .edu-picture-actions .edu-remove{background:white;color:#b91c1c;border:1px solid #efb5b5}
      .edu-picture-actions button:disabled{opacity:.6;cursor:default}
      .edu-format{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;font-size:12px;color:#59378e}
      .edu-format select{border:1px solid #d6c7ef;border-radius:6px;padding:5px;background:white;color:#344054}
      .edu-show-text{display:flex;align-items:center;gap:6px;font-size:12px;margin-top:8px;color:#344054}
    `}</style>
  </div>;
}
