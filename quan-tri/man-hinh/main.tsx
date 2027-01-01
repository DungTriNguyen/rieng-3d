import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import bieuTuong from "@brand/logo/bieu-tuong/bieu-tuong.svg?raw";
import { UngDung } from "./ung-dung";
import "./kieu.css";

const icon = document.createElement("link");
icon.rel = "icon";
icon.href = `data:image/svg+xml,${encodeURIComponent(bieuTuong)}`;
document.head.append(icon);

createRoot(document.getElementById("goc")!).render(
  <StrictMode>
    <UngDung />
  </StrictMode>,
);
