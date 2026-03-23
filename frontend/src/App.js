import { useState } from "react";
import GlobePanel from "./components/GlobePanel";
import ChatPanel from "./components/ChatPanel";
import "./App.css";

function App() {
  const [command, setCommand] = useState(null);

  return (
    <div className="app-layout">
      <div className="app-layout__globe">
        <GlobePanel command={command} />
      </div>
      <div className="app-layout__chat">
        <ChatPanel onCommand={setCommand} />
      </div>
    </div>
  );
}

export default App;
