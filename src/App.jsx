import CanvasEditor from "./CanvasEditor";

function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        backgroundColor: "#222",
        display: "flex",
        justifyContent: "center", // center left-right
        alignItems: "center",     // center top-bottom
      }}
    >
      <div
        style={{
          color: "#fff",
          textAlign: "center",
        }}
      >
        <h1 style={{ marginBottom: 20 }}>Retail Media Creative Builder</h1>
        <CanvasEditor />
      </div>
    </div>
  );
}

export default App;
