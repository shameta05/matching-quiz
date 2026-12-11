
export function showMiniQuizSaved() {
  if (document.getElementById("eduvels-mini-saved")) return;

  const dialog = document.createElement("dialog");
  dialog.id = "eduvels-mini-saved";

  dialog.style.cssText = `
    position:fixed;
    inset:0;
    margin:auto;
    width:380px;
    max-width:90vw;
    padding:30px;
    border:1px solid #C4B5FD;
    border-radius:14px;
    background:#FFFFFF;
    color:#392366;
    text-align:center;
    box-shadow:0 12px 40px #0003;
    font-family:Arial,sans-serif;
    box-sizing:border-box;
  `;

  dialog.innerHTML = `
    <div style="
      width:56px;
      height:56px;
      margin:0 auto 16px;
      border:3px solid #16A34A;
      border-radius:50%;
      color:#16A34A;
      font-size:36px;
      line-height:50px;
      box-sizing:border-box;
    ">✓</div>

    <h2 style="
      color:#166534;
      font-size:23px;
      margin:0 0 12px;
      font-weight:500;
    ">Saved Successfully!</h2>

    <p style="font-size:14px;margin:0 0 24px;">
      Your game has been saved.
    </p>

    <button type="button" style="
      background:#6D28D9;
      color:#FFFFFF;
      border:1px solid #6D28D9;
      border-radius:8px;
      padding:12px 36px;
      min-width:110px;
      font-size:14px;
      cursor:pointer;
    ">OK</button>
  `;

  dialog.querySelector("button")?.addEventListener(
    "click", () => dialog.close()
  );

  dialog.addEventListener(
    "close", () => dialog.remove(),
    {once:true}
  );

  document.body.appendChild(dialog);
  dialog.showModal();
}
