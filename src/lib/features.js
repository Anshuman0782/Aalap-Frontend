import moment from "moment";

const fileFormat = (url="") => {
    const fileExt = url.split('?')[0].split('.').pop().toLowerCase();
    if(["mp4", "webm", "ogg", "mov"].includes(fileExt))
        return "video";
    if(["mp3", "wav", "m4a", "aac", "oga"].includes(fileExt))
        return "audio";
    if(["png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "svg"].includes(fileExt))
        return "image";

        return "file";
};

const transformImage = (url = "", width =100) => {
    const newUrl = url.replace("upload/", `upload/dpr_auto/w_${width}/`);
    return newUrl; 

};
const getLast7Days = () => {

    const currentDate = moment();
    const last7Days = [];

    for(let i=0; i < 7; i++){
        
        const dayDate = currentDate.clone().subtract(i, "days");
        const dayName = dayDate.format("dddd");
        last7Days.unshift(dayName);
    }
    return last7Days;

};

const getOrSaveFromStorage = ({ key, value, get}) => {
    if(get) 
        return localStorage.getItem(key)
        ? JSON.parse(localStorage.getItem(key))
        :null;
        else localStorage.setItem(key, JSON.stringify(value));
};
export {fileFormat, transformImage, getLast7Days, getOrSaveFromStorage};
// ---- Attachments ----------------------------------------------------------

// Kind of an attachment: "image" | "video" | "audio" | "file".
// Uses the saved file type when we have it, else the URL's extension.
const attachmentKind = (attachment = {}) => {
    const mime = attachment.mimetype || "";
    if (mime.startsWith("image/") && mime !== "image/svg+xml") return "image";
    if (mime.startsWith("video/")) return "video";
    if (mime.startsWith("audio/")) return "audio";
    if (mime) return "file";
    return fileFormat(attachment.url);
};

const fileExtension = (nameOrUrl = "") => {
    const clean = String(nameOrUrl).split("?")[0].split("#")[0];
    const m = /\.([a-z0-9]{1,8})$/i.exec(clean);
    return m ? m[1].toUpperCase() : "";
};

const attachmentName = (attachment = {}) =>
    attachment.name ||
    decodeURIComponent(String(attachment.url || "").split("?")[0].split("/").pop() || "File");

const formatBytes = (bytes) => {
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// Save a file with its real name. Cloudinary allows cross-origin reads, so we
// fetch it as a blob; if that fails we simply open it in a new tab.
const downloadFile = async (url, name) => {
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        const href = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = href;
        a.download = name || attachmentName({ url });
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(href), 10000);
    } catch {
        window.open(url, "_blank", "noopener");
    }
};

const openFile = (url) => window.open(url, "_blank", "noopener");

export { attachmentKind, fileExtension, attachmentName, formatBytes, downloadFile, openFile };
