import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Splitter from "./pages/Splitter";

function App() {
  return <>
  <BrowserRouter>
  <Routes>
    <Route path="/" element={<Splitter/>}/>
  </Routes>
  </BrowserRouter>
  </>;
}

export default App;
