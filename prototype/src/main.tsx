import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./global.css";
import RouteConfig from "./routes";
import { initializeSampleLogs, initializeSession } from "./utils/generateSampleLogs";

// アプリケーション初期化
const initializeApp = () => {
  // セッション情報の初期化
  initializeSession();
  
  // サンプルログデータの初期化（データがない場合のみ）
  initializeSampleLogs();
};

// アプリケーション起動時に初期化を実行
initializeApp();

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <RouteConfig />
    </BrowserRouter>
  </StrictMode>
);
