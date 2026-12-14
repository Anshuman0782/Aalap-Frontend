import React from "react";

// Finds web links in text: http(s)://..., www.example.com, or example.com/path
export const URL_REGEX =
  /\b((?:https?:\/\/|www\.)[^\s<>"']+|(?:[a-z0-9-]+\.)+(?:com|in|org|net|io|app|dev|co|me|edu|gov|info|xyz|ai|tv|ly|gg)(?:\/[^\s<>"']*)?)/gi;

const TRAILING = /[.,!?;:)\]}'"]+$/;

export const normalizeUrl = (raw) => (/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);

export const findLinks = (text = "") =>
  (String(text).match(URL_REGEX) || []).map((m) => normalizeUrl(m.replace(TRAILING, "")));

// Renders text with clickable links, keeping line breaks.
const Linkify = ({ text = "", linkColor = "#027eb5", onLinkClick }) => {
  const parts = [];
  let last = 0;
  String(text).replace(URL_REGEX, (match, _g, offset) => {
    const clean = match.replace(TRAILING, "");
    if (offset > last) parts.push(text.slice(last, offset));
    parts.push(
      <a
        key={offset}
        href={normalizeUrl(clean)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          e.stopPropagation();
          onLinkClick?.(e);
        }}
        style={{ color: linkColor, textDecoration: "underline", wordBreak: "break-all" }}
      >
        {clean}
      </a>
    );
    last = offset + clean.length;
    return match;
  });
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
};

export default Linkify;
