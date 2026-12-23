import { Settings } from "@/domain/settings/models/settings";
import styles from "@/styles/timer.css?inline";
import { getEffectiveColorScheme } from "@/lib/color-scheme";
import { changeLanguage } from "@/i18n/config";
import { NotificationType } from "@/types/enums/NotificationType";
import { render } from "preact";
import Timer from "./content/Timer";

export default defineContentScript({
  matches: ["<all_urls>"],
  cssInjectionMode: "manual",
  main() {
    chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
      sendResponse("Received");
      const { duration } = message;
      const settings = await Settings.get();
      changeLanguage(settings.language);

      const contentRoot = document.createElement("div");
      contentRoot.id = "snack-time-root";
      contentRoot.style.display = "block";
      contentRoot.style.position = "fixed";

      switch (settings.timerPosition) {
        case "top-left":
          contentRoot.style.top = "10px";
          contentRoot.style.left = "10px";
          break;
        case "top-right":
          contentRoot.style.top = "10px";
          contentRoot.style.right = "10px";
          break;
        case "bottom-left":
          contentRoot.style.bottom = "10px";
          contentRoot.style.left = "10px";
          break;
        case "bottom-right":
          contentRoot.style.bottom = "10px";
          contentRoot.style.right = "10px";
          break;
        case "center":
          contentRoot.style.top = "50%";
          contentRoot.style.left = "50%";
          contentRoot.style.transform = "translate(-50%, -50%)";
          break;
        default:
          contentRoot.style.top = "10px";
          contentRoot.style.right = "10px";
      }
      contentRoot.style.zIndex = "calc(infinity)";
      contentRoot.style.fontSize = "16px";
      contentRoot.style.display = "grid";
      contentRoot.style.gridTemplateRows = "1fr auto";
      contentRoot.style.fontFamily = "Arial, sans-serif";
      contentRoot.style.pointerEvents = "auto";
      document.body.append(contentRoot);

      const documentListeners = new AbortController();
      const { signal } = documentListeners;
      let isDragging = false;
      let offsetX = 0;
      let offsetY = 0;
      let timerX = 0;
      let timerY = 0;
      contentRoot.addEventListener("mousedown", (event) => {
        if (event.target === contentRoot || event.target === shadowContainer) {
          event.stopPropagation();
          event.preventDefault();
          isDragging = true;
          offsetX = event.offsetX;
          offsetY = event.offsetY;
        }
      });
      document.addEventListener(
        "mousemove",
        (event) => {
          if (isDragging) {
            event.stopPropagation();
            event.preventDefault();
            timerX = event.clientX - offsetX;
            timerY = event.clientY - offsetY;

            contentRoot.style.top = "";
            contentRoot.style.bottom = "";
            contentRoot.style.left = "";
            contentRoot.style.right = "";
            contentRoot.style.transform = "";

            contentRoot.style.left = `${timerX}px`;
            contentRoot.style.top = `${timerY}px`;
          }
        },
        { signal },
      );
      document.addEventListener(
        "mouseup",
        (event) => {
          if (isDragging) {
            event.stopPropagation();
            event.preventDefault();
            isDragging = false;
          }
        },
        { signal },
      );

      const shadowRoot = contentRoot.attachShadow({ mode: "closed" });
      const shadowContainer = document.createElement("div");
      shadowContainer.id = "snack-time-container";
      shadowContainer.style.display = "contents";
      shadowRoot.appendChild(shadowContainer);

      const effectiveScheme = getEffectiveColorScheme(settings.colorScheme);
      shadowContainer.classList.add(effectiveScheme);

      const deleteRoot = () => {
        documentListeners.abort();
        render(null, shadowContainer);
        contentRoot.remove();
      };

      render(
        <>
          <style>{styles}</style>
          <Timer
            initialTime={duration}
            close={deleteRoot}
            soundEnabled={settings.notificationType === NotificationType.Alarm}
            alarmSound={settings.alarmSound}
            volume={settings.volume}
          />
        </>,
        shadowContainer,
      );
    });
  },
});
