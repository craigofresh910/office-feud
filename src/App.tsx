import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Join from "./pages/Join";
import Host from "./pages/Host";
import Player from "./pages/Player";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/join" element={<Join />} />
        <Route path="/host/:code" element={<Host />} />
        <Route path="/player/:code" element={<Player />} />
      </Routes>
    </BrowserRouter>
  );
}
