// App.tsx
import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";

const { width } = Dimensions.get("window");
const GRID_SIZE = 20;
const CELL_SIZE = Math.floor(width / GRID_SIZE);
const BOARD_SIZE = GRID_SIZE * CELL_SIZE;

// Definimos un tipo para una coordenada [x, y]
type Position = [number, number];

const getRandomPos = (exclude: Position[] = []): Position => {
  let pos: Position;
  do {
    pos = [
      Math.floor(Math.random() * GRID_SIZE),
      Math.floor(Math.random() * GRID_SIZE),
    ];
  } while (exclude.some((e) => e[0] === pos[0] && e[1] === pos[1]));
  return pos;
};

// Definimos los tipos para temas
type Theme = {
  bg: string;
  boardBg: string;
  text: string;
  head: string;
  body: string;
  food: string;
  btn: string;
  btnText: string;
  overlay: string;
  border: string;
};

const themes: { light: Theme; dark: Theme } = {
  light: {
    bg: "#f2f4f7",
    boardBg: "#ffffff",
    text: "#111827",
    head: "#0ea5a4",
    body: "#60a5fa",
    food: "#ef4444",
    btn: "#111827",
    btnText: "#ffffff",
    overlay: "rgba(255,255,255,0.9)",
    border: "#00000010",
  },
  dark: {
    bg: "#0b1220",
    boardBg: "#071126",
    text: "#e6eef8",
    head: "#7dd3fc",
    body: "#60a5fa",
    food: "#fb7185",
    btn: "#e6eef8",
    btnText: "#071126",
    overlay: "rgba(0,0,0,0.6)",
    border: "#ffffff10",
  },
};

export default function App() {
  const [snake, setSnake] = useState<Position[]>([
    [8, 10],
    [7, 10],
    [6, 10],
  ]);
  const [dir, setDir] = useState<Position>([1, 0]);
  const [food, setFood] = useState<Position>(
    getRandomPos([
      [8, 10],
      [7, 10],
      [6, 10],
    ])
  );
  const [running, setRunning] = useState(true);
  const [score, setScore] = useState(0);
  const [dark, setDark] = useState(false);
  const [speed, setSpeed] = useState(120); // 👈 velocidad inicial

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!running) return;

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setSnake((prev) => {
        const head = prev[0];
        const newHead: Position = [head[0] + dir[0], head[1] + dir[1]];

        // envolver paredes
        if (newHead[0] < 0) newHead[0] = GRID_SIZE - 1;
        if (newHead[0] >= GRID_SIZE) newHead[0] = 0;
        if (newHead[1] < 0) newHead[1] = GRID_SIZE - 1;
        if (newHead[1] >= GRID_SIZE) newHead[1] = 0;

        // colisión con cuerpo
        if (prev.some((p) => p[0] === newHead[0] && p[1] === newHead[1])) {
          setRunning(false);
          return prev;
        }

        const ate = newHead[0] === food[0] && newHead[1] === food[1];
        const newSnake = [newHead, ...prev];

        if (!ate) {
          newSnake.pop();
        } else {
          setScore((s) => s + 1);
          setFood(getRandomPos(newSnake));
          setDark((d) => !d);

          // 👇 aumentar velocidad al comer
          setSpeed((prevSpeed) => Math.max(prevSpeed - 5, 50));
        }

        return newSnake;
      });
    }, speed);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [dir, running, food, speed]);

  const changeDir = (newDir: Position) => {
    setDir((prev) => {
      if (prev[0] + newDir[0] === 0 && prev[1] + newDir[1] === 0) {
        return prev;
      }
      return newDir;
    });
  };

  const resetGame = () => {
    setSnake([
      [8, 10],
      [7, 10],
      [6, 10],
    ]);
    setDir([1, 0]);
    setFood(
      getRandomPos([
        [8, 10],
        [7, 10],
        [6, 10],
      ])
    );
    setScore(0);
    setDark(false);
    setSpeed(120); // 👈 reset velocidad
    setRunning(true);
  };

  const theme = dark ? themes.dark : themes.light;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.topBar}>
        <Text style={[styles.scoreText, { color: theme.text }]}>
          Score: {score}
        </Text>
        <Text style={[styles.modeText, { color: theme.text }]}>
          {dark ? "Modo oscuro" : "Modo claro"}
        </Text>
      </View>

      <View
        style={[
          styles.boardWrapper,
          {
            width: BOARD_SIZE,
            height: BOARD_SIZE,
            backgroundColor: theme.boardBg,
            borderColor: theme.border,
          },
        ]}
      >
        {snake.map((s, idx) => (
          <View
            key={idx}
            style={{
              position: "absolute",
              left: s[0] * CELL_SIZE,
              top: s[1] * CELL_SIZE,
              width: CELL_SIZE,
              height: CELL_SIZE,
              backgroundColor: idx === 0 ? theme.head : theme.body,
            }}
          />
        ))}

        <View
          style={{
            position: "absolute",
            left: food[0] * CELL_SIZE,
            top: food[1] * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
            backgroundColor: theme.food,
            borderRadius: 4,
          }}
        />

        {!running && (
          <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
            <Text style={[styles.gameOverText, { color: theme.text }]}>
              Game Over
            </Text>
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: theme.btn }]}
              onPress={resetGame}
            >
              <Text style={{ color: theme.btnText }}>Reiniciar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.controls}>
        <View style={styles.row}>
          <TouchableOpacity
            onPress={() => changeDir([0, -1])}
            style={[styles.controlBtn, { backgroundColor: theme.btn }]}
          >
            <Text style={[styles.controlTxt, { color: theme.btnText }]}>↑</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.row, { justifyContent: "space-between" }]}>
          <TouchableOpacity
            onPress={() => changeDir([-1, 0])}
            style={[styles.controlBtn, { backgroundColor: theme.btn }]}
          >
            <Text style={[styles.controlTxt, { color: theme.btnText }]}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => changeDir([1, 0])}
            style={[styles.controlBtn, { backgroundColor: theme.btn }]}
          >
            <Text style={[styles.controlTxt, { color: theme.btnText }]}>→</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.row}>
          <TouchableOpacity
            onPress={() => changeDir([0, 1])}
            style={[styles.controlBtn, { backgroundColor: theme.btn }]}
          >
            <Text style={[styles.controlTxt, { color: theme.btnText }]}>↓</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.pauseBtn, { backgroundColor: theme.btn }]}
          onPress={() => setRunning((r) => !r)}
        >
          <Text style={{ color: theme.btnText }}>
            {running ? "Pausar" : "Continuar"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.resetSmall, { borderColor: theme.text }]}
          onPress={resetGame}
        >
          <Text style={{ color: theme.text }}>Reset</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", paddingTop: 20 },
  topBar: {
    width: "90%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  scoreText: { fontSize: 18, fontWeight: "600" },
  modeText: { fontSize: 14 },
  boardWrapper: { borderWidth: 2, position: "relative" },
  controls: { marginTop: 18, alignItems: "center" },
  row: {
    flexDirection: "row",
    width: 200,
    justifyContent: "center",
    marginVertical: 6,
  },
  controlBtn: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  controlTxt: { fontSize: 28, fontWeight: "700" },
  overlay: {
    position: "absolute",
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  gameOverText: { fontSize: 36, fontWeight: "800", marginBottom: 12 },
  btn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8 },
  footer: {
    flexDirection: "row",
    width: "90%",
    marginTop: 18,
    justifyContent: "space-between",
  },
  pauseBtn: { padding: 10, borderRadius: 8 },
  resetSmall: { padding: 10, borderRadius: 8, borderWidth: 1 },
});
