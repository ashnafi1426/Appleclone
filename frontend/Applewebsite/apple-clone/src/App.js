import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navigation from "./components/Nav/Nav";
import Footer from "./components/Footer/Footer";
import Main from "./components/Main/Main";

import Iphone from "./pages/Iphone/Iphone";
import Mac from "./pages/Mac/Mac";
import Four04 from "./pages/Four04/Four04";
import Productpage from "./pages/Productpage/Productpage";
import "./css/style.css";

function App() {
  return (
    <Router>y
      <Navigation />
      <Routes>
        <Route path="/" element={<Main />} />
        <Route path="/mac" element={<Mac />} />
        <Route path="/iphone" element={<Iphone />} />
        <Route path="/iphone/:pid" element={<Productpage />} />
        {/* Catch-all route for 404 */}
        <Route path="*" element={<Four04 />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
