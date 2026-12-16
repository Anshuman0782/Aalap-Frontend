// Opening and downloading attachments.
// Documents (PDF, Word, ZIP, ...) are stored privately, so the app asks the
// server for a short-lived link first. Photos, videos and audio open directly.
import axios from "axios";
import toast from "react-hot-toast";
import { server } from "../constants/config";

const needsServerLink = (url = "") =>
  url.includes("res.cloudinary.com") && (url.includes("/raw/upload/") || /\.pdf($|\?)/i.test(url));

const fileLink = async (url, download) => {
  const { data } = await axios.get(`${server}/api/v1/chat/file-link`, {
    params: { url },
    withCredentials: true,
  });
  return `${server}/api/v1/file/${data.token}${download ? "?download=1" : ""}`;
};

const errorText = (e) => e?.response?.data?.message || "Couldn't open this file";

export const openFile = async (url) => {
  if (!needsServerLink(url)) {
    window.open(url, "_blank", "noopener");
    return;
  }
  // Open the tab right away (inside the click) so pop-up blockers allow it
  const tab = window.open("", "_blank");
  if (tab) {
    tab.opener = null;
    tab.document.title = "Opening file…";
    tab.document.body.style.cssText = "font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0;color:#3b3b72";
    tab.document.body.textContent = "Opening file…";
  }
  try {
    const link = await fileLink(url);
    if (tab) tab.location.replace(link);
    else window.location.assign(link);
  } catch (e) {
    tab?.close();
    toast.error(errorText(e));
  }
};

export const downloadFile = async (url, name) => {
  const id = toast.loading("Downloading…");
  try {
    const href = needsServerLink(url) ? await fileLink(url, true) : null;
    const a = document.createElement("a");
    if (href) {
      a.href = href; // the server sends it as a download with the right name
    } else {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      a.href = URL.createObjectURL(await res.blob());
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }
    a.download = name || "";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast.success("Download started", { id });
  } catch (e) {
    toast.error(e?.response ? errorText(e) : "Couldn't download this file", { id });
  }
};
