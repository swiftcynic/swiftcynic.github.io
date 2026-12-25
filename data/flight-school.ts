// Data for /writing/flight-school, from Dhruv's B.Tech major project report
// "Optimizing Reinforcement Learning with Academic Learning Flow and Benchmarking the Performance"
// (Dhruv Salot and Vrinda Jikadra, guided by Dr. Kriti Srivastava, DJSCE, University of Mumbai, 2023-24).
//
// Training curves are traced from the TensorBoard screenshots in the report (Fig. 6.1 and 6.2): the smoothed
// line of each run, sampled every 10,000 steps by pixel colour. They are accurate to roughly ±0.01 reward
// and ±1 step of episode length. The end values (500k) are the exact "Smoothed" numbers TensorBoard prints.
// Fig. 6.1 clips the linear run at the top edge for 480k–490k, so those two points are interpolated.

export type RunKey = "linear" | "log" | "vanilla";

export const runs: { key: RunKey; name: string; short: string; color: string; note: string }[] = [
  { key: "linear", name: "Academic learning, linear academies", short: "Academic · linear", color: "#eb1600", note: "Evenly spaced academies" },
  { key: "log", name: "Academic learning, logarithmic academies", short: "Academic · log", color: "#016bc1", note: "Log-decay academies" },
  { key: "vanilla", name: "Vanilla PPO (no academies)", short: "Vanilla PPO", color: "#90a5b1", note: "Full penalties from step one" },
];

export const steps = Array.from({ length: 50 }, (_, i) => (i + 1) * 10_000);

// Environment / Cumulative Reward (mean reward per episode), smoothed.
export const reward: Record<RunKey, number[]> = {
  linear: [-0.991, -0.99, -0.985, -0.975, -0.974, -0.966, -0.957, -0.95, -0.947, -0.938, -0.937, -0.932, -0.921, -0.903, -0.885, -0.871, -0.866, -0.862, -0.829, -0.797, -0.765, -0.732, -0.715, -0.697, -0.665, -0.65, -0.635, -0.621, -0.576, -0.531, -0.512, -0.479, -0.444, -0.4, -0.337, -0.25, -0.209, -0.188, -0.218, -0.174, -0.15, -0.104, -0.115, -0.21, -0.224, -0.178, -0.153, -0.13, -0.12, -0.109],
  log: [-1.009, -1.007, -1.01, -1.016, -1.016, -1.012, -1.007, -1.007, -1.01, -1.01, -1.013, -1.01, -1.0, -0.988, -0.987, -0.987, -0.984, -0.987, -0.979, -0.975, -0.968, -0.95, -0.946, -0.943, -0.94, -0.94, -0.941, -0.928, -0.926, -0.915, -0.904, -0.897, -0.882, -0.876, -0.874, -0.865, -0.862, -0.859, -0.857, -0.862, -0.859, -0.843, -0.846, -0.846, -0.837, -0.826, -0.829, -0.834, -0.834, -0.827],
  vanilla: [-0.985, -0.985, -0.993, -0.991, -0.997, -1.003, -1.001, -1.003, -1.006, -1.007, -1.009, -1.015, -1.013, -1.012, -1.013, -1.013, -1.016, -1.016, -1.013, -1.016, -1.013, -1.013, -1.013, -1.013, -1.01, -1.01, -1.007, -1.01, -1.007, -1.0, -0.999, -0.996, -0.994, -0.994, -0.988, -0.981, -0.972, -0.966, -0.96, -0.946, -0.934, -0.912, -0.912, -0.897, -0.885, -0.871, -0.862, -0.85, -0.829, -0.821],
};

// Environment / Episode Length (steps before the episode ended), smoothed.
// Fig. 6.2 clips the linear run above 85 steps from 470k, so 470k–490k are interpolated to the printed end value.
export const episodeLength: Record<RunKey, number[]> = {
  linear: [16.8, 17.0, 18.4, 20.0, 21.0, 22.5, 23.7, 24.9, 25.5, 26.6, 26.8, 27.4, 28.8, 30.1, 31.5, 31.2, 31.2, 31.2, 33.4, 35.8, 37.8, 40.1, 41.8, 43.3, 45.6, 46.8, 48.2, 50.4, 54.0, 57.5, 58.6, 59.9, 61.4, 64.4, 68.5, 74.2, 77.9, 78.6, 76.2, 77.8, 79.2, 82.5, 83.8, 80.4, 80.3, 84.1, 86.3, 88.5, 90.7, 92.9],
  log: [37.6, 37.3, 37.3, 37.0, 36.4, 36.2, 36.2, 36.2, 36.7, 37.3, 37.5, 38.1, 38.6, 39.3, 40.3, 40.1, 40.3, 40.8, 41.4, 41.4, 42.1, 43.4, 43.6, 43.6, 43.4, 43.3, 43.3, 43.8, 43.8, 44.7, 45.2, 44.9, 45.8, 46.3, 46.3, 46.8, 47.1, 46.8, 46.8, 47.1, 46.3, 46.6, 46.3, 46.0, 46.3, 47.1, 46.8, 46.8, 46.8, 47.6],
  vanilla: [25.9, 26.0, 25.5, 25.2, 24.0, 23.0, 22.5, 21.9, 21.1, 20.3, 20.3, 20.0, 20.0, 20.0, 19.7, 19.6, 19.5, 19.2, 19.2, 19.2, 19.6, 20.0, 20.8, 20.8, 21.0, 21.4, 21.9, 22.5, 23.0, 23.6, 24.1, 25.2, 25.8, 26.3, 26.6, 27.5, 27.9, 28.8, 29.0, 31.1, 33.4, 35.9, 36.3, 36.7, 38.1, 39.2, 40.3, 41.1, 42.5, 43.2],
};

// Exact end-of-run values printed in the TensorBoard legends (step 500,000).
export const finals: Record<RunKey, { reward: number; length: number; minutes: number }> = {
  linear: { reward: -0.1091, length: 92.86, minutes: 17.38 },
  log: { reward: -0.827, length: 47.59, minutes: 17.23 },
  vanilla: { reward: -0.8211, length: 43.24, minutes: 17.78 },
};

// Fig. 6.3, the 50,000-step trial runs (smoothed reward, read off the marked points).
export const trial: Record<RunKey, number[]> = {
  linear: [-0.926, -0.91, -0.913, -0.908, -0.9108],
  log: [-0.973, -0.971, -0.979, -0.975, -0.9835],
  vanilla: [-0.944, -0.95, -0.957, -0.957, -0.9567],
};

// The environment, from Chapter 4.
export const world = {
  size: "1,000 m × 1,000 m",
  checkpoints: 16,
  lidarRays: 21,
  lidarLayers: 3,
  raysPerLayer: 7,
  fov: 140,
  checkpointObs: 6,
  actions: ["Pitch up", "Pitch down", "Turn left", "Turn right", "Boost"],
  startRadius: 50, // metres: the report's example first academy rewards getting within 50 m
};

/** Academy thresholds K for x = 1..n. Uniform is Eqn. 1 of the report, read from the widest radius down. */
export function academies(n: number, kind: "linear" | "log", max = 50, min = 0): number[] {
  return Array.from({ length: n }, (_, i) => {
    const x = i + 1;
    if (n === 1) return min;
    if (kind === "linear") return max - (x - 1) * ((max - min) / (n - 1));
    // Log decay: one reading of "logarithmic" spacing. The report names it but doesn't print the formula.
    return min + (max - min) * (1 - Math.log(x) / Math.log(n));
  });
}
