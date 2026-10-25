import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import HistoryTestApp from "./history-ui";
import { installHistoryFixtures } from "./historyFixtures";

installHistoryFixtures();
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <HistoryTestApp />
  </BrowserRouter>,
);
