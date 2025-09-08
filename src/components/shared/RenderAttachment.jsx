import React from "react";
import { transformImage } from "../../lib/features";
import { FileOpen as FileOpenIcon } from "@mui/icons-material";

const RenderAttachment = (file, url) => {
  
    switch (file) {
        case "video":
          return  <video src={url}
             preload="none"
              width={"200px"}
               controls />;
            break;
            case "image":
              return  <img 
                src={transformImage(url, 200)} 
                alt="Attachement" 
                width={"200 px"}
                height={"150 px"}
                style={{
                    objectFit: "contain",
                }}
                    />;
                break;
                case "audio":
          return  <video src={url}
             preload="none" 
             controls />;
            break;
                
                default:
               return <FileOpenIcon />;
                
    }
};

export default RenderAttachment;
