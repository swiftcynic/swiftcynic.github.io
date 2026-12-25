// Data for /writing/crop-pests, taken from Dhruv's Crop_Pest_Detection.ipynb (Google Colab).
// Per-epoch metrics are parsed from the COCO evaluation printed after every epoch of each training run.
// Class counts are read off the notebook's bar chart (50% subset of the training split); the box total
// matches the converter's printed 7,551 annotations exactly.

export const colabUrl = "https://colab.research.google.com/drive/19W5neRKkyqWGWVxIg8puNB9SBQr3-nc7";
export const repoUrl = "https://github.com/swiftcynic/frcnn-utils";
export const datasetUrl = "https://www.kaggle.com/datasets/rupankarmajumdar/crop-pests-dataset";

export type RunKey = "rgb" | "gray" | "mobilenet" | "aug" | "big";

type Curves = { ap: number[]; ap50: number[]; ar: number[]; loss: number[] };

export const curves: Record<RunKey, Curves> = {
  rgb: { ap: [0.04, 0.077, 0.114, 0.187, 0.217, 0.227, 0.244, 0.266, 0.271, 0.269], ap50: [0.118, 0.163, 0.234, 0.345, 0.398, 0.442, 0.461, 0.526, 0.526, 0.541], ar: [0.292, 0.339, 0.353, 0.41, 0.407, 0.413, 0.411, 0.413, 0.418, 0.39], loss: [0.6333, 0.3428, 0.317, 0.2805, 0.2491, 0.2226, 0.1992, 0.179, 0.1618, 0.1491] },
  gray: { ap: [0.023, 0.04, 0.061, 0.067, 0.094, 0.159, 0.158, 0.186, 0.197, 0.226], ap50: [0.067, 0.105, 0.141, 0.14, 0.176, 0.28, 0.328, 0.363, 0.386, 0.443], ar: [0.242, 0.311, 0.331, 0.334, 0.374, 0.401, 0.375, 0.386, 0.369, 0.374], loss: [0.6445, 0.3356, 0.3292, 0.3162, 0.2915, 0.2658, 0.2431, 0.2254, 0.2084, 0.191] },
  mobilenet: { ap: [0.096, 0.203, 0.231, 0.263, 0.239, 0.289, 0.321, 0.312, 0.281, 0.331], ap50: [0.204, 0.376, 0.478, 0.518, 0.481, 0.578, 0.598, 0.591, 0.547, 0.619], ar: [0.355, 0.375, 0.364, 0.387, 0.374, 0.382, 0.413, 0.401, 0.388, 0.419], loss: [1.4916, 1.1434, 1.075, 0.9914, 0.8842, 0.7998, 0.7758, 0.6968, 0.6804, 0.6353] },
  aug: { ap: [0.051, 0.084, 0.124, 0.161, 0.192, 0.199, 0.24, 0.267, 0.222, 0.247], ap50: [0.112, 0.155, 0.223, 0.307, 0.364, 0.389, 0.449, 0.502, 0.416, 0.471], ar: [0.25, 0.3, 0.355, 0.361, 0.364, 0.372, 0.368, 0.388, 0.344, 0.366], loss: [1.2848, 1.0156, 0.9623, 0.939, 1.0054, 0.9298, 0.9029, 0.8896, 0.8452, 0.8194] },
  big: { ap: [0.094, 0.165, 0.206, 0.238, 0.256, 0.281, 0.282, 0.291, 0.309, 0.312, 0.309, 0.311, 0.318, 0.325, 0.327, 0.322, 0.336, 0.328, 0.339, 0.322, 0.333, 0.33, 0.329, 0.334, 0.323, 0.328, 0.33, 0.327, 0.326, 0.335, 0.33, 0.336, 0.323, 0.333, 0.325, 0.331, 0.324, 0.333, 0.325, 0.327, 0.331, 0.324, 0.323, 0.324, 0.323, 0.322, 0.326, 0.322, 0.319, 0.327], ap50: [0.195, 0.33, 0.405, 0.456, 0.496, 0.535, 0.544, 0.562, 0.579, 0.582, 0.587, 0.581, 0.597, 0.605, 0.609, 0.61, 0.625, 0.614, 0.618, 0.607, 0.627, 0.61, 0.621, 0.62, 0.622, 0.62, 0.618, 0.602, 0.623, 0.626, 0.616, 0.624, 0.617, 0.629, 0.608, 0.627, 0.612, 0.626, 0.624, 0.626, 0.63, 0.623, 0.602, 0.612, 0.608, 0.614, 0.616, 0.617, 0.616, 0.623], ar: [0.324, 0.384, 0.4, 0.419, 0.431, 0.439, 0.435, 0.434, 0.44, 0.454, 0.435, 0.447, 0.452, 0.452, 0.448, 0.444, 0.452, 0.449, 0.451, 0.443, 0.45, 0.447, 0.438, 0.443, 0.435, 0.437, 0.438, 0.445, 0.448, 0.438, 0.438, 0.444, 0.427, 0.435, 0.428, 0.438, 0.434, 0.432, 0.43, 0.428, 0.432, 0.429, 0.424, 0.427, 0.425, 0.426, 0.425, 0.422, 0.42, 0.431], loss: [1.2134, 1.0763, 1.0088, 0.9656, 0.9404, 0.9157, 0.9077, 0.8958, 0.876, 0.8661, 0.8576, 0.8484, 0.8421, 0.8298, 0.8097, 0.8048, 0.7944, 0.7855, 0.7705, 0.7605, 0.7535, 0.7508, 0.7342, 0.7146, 0.6981, 0.6976, 0.6971, 0.6835, 0.6744, 0.6591, 0.6591, 0.647, 0.6377, 0.6217, 0.6177, 0.6047, 0.5859, 0.5934, 0.583, 0.5701, 0.5603, 0.5522, 0.5454, 0.5398, 0.5352, 0.5262, 0.5128, 0.5116, 0.4973, 0.4976] },};

export const runs: {
  key: RunKey;
  n: string;
  name: string;
  short: string;
  color: string;
  backbone: string;
  input: string;
  data: string;
  epochs: number;
  // Mean model time per evaluation batch of 16 images, seconds (from the last epoch's eval).
  batchTime: number;
  // Wall-clock training time per epoch.
  epochTime: string;
  verdict: string;
}[] = [
  {
    key: "rgb",
    n: "01",
    name: "ResNet-50 · RGB",
    short: "RGB",
    color: "#016bc1",
    backbone: "ResNet-50 FPN",
    input: "RGB, 320×320",
    data: "10% (1,149 images)",
    epochs: 10,
    batchTime: 0.187,
    epochTime: "36 s",
    verdict: "Baseline",
  },
  {
    key: "gray",
    n: "02",
    name: "ResNet-50 · Grayscale",
    short: "Grayscale",
    color: "#90a5b1",
    backbone: "ResNet-50 FPN",
    input: "Grayscale, 320×320",
    data: "10% (1,149 images)",
    epochs: 10,
    batchTime: 0.188,
    epochTime: "36 s",
    verdict: "Kept, despite scoring lower",
  },
  {
    key: "mobilenet",
    n: "03",
    name: "MobileNetV3 · Grayscale",
    short: "MobileNetV3",
    color: "#eb1600",
    backbone: "MobileNetV3-Large FPN",
    input: "Grayscale, 320×320",
    data: "10% (1,149 images)",
    epochs: 10,
    batchTime: 0.075,
    epochTime: "18 s",
    verdict: "Winner: best and fastest",
  },
  {
    key: "aug",
    n: "04",
    name: "MobileNetV3 · Heavy augmentation",
    short: "Augmented",
    color: "#00875c",
    backbone: "MobileNetV3-Large FPN",
    input: "Grayscale + jitter, blur, elastic",
    data: "10% (1,149 images)",
    epochs: 10,
    batchTime: 0.08,
    epochTime: "56 s",
    verdict: "Dropped: augmentation hurt",
  },
  {
    key: "big",
    n: "05",
    name: "MobileNetV3 · The big run",
    short: "Big run",
    color: "#1b3139",
    backbone: "MobileNetV3-Large FPN",
    input: "Grayscale + blur",
    data: "50% (5,749 images)",
    epochs: 50,
    batchTime: 0.074,
    epochTime: "1 min 50 s",
    verdict: "Final model",
  },
];

export const splits = { train: 11502, valid: 1095, test: 546 };

// [class, boxes, images] in the 50% training subset.
export const classCounts: [string, number, number][] = [
  ["ant", 1137, 525],
  ["bee", 718, 545],
  ["beetle", 494, 426],
  ["caterpillar", 863, 426],
  ["earthworm", 540, 370],
  ["earwig", 589, 486],
  ["grasshopper", 548, 530],
  ["moth", 548, 548],
  ["slug", 460, 408],
  ["snail", 605, 545],
  ["wasp", 592, 504],
  ["weevil", 457, 450],
];

// What the model sees: one random training batch per setting (6 of 16 shown).
export const batches = [
  { key: "rgb", label: "RGB", note: "Run 01. Resized to 320×320, colour kept." },
  { key: "gray", label: "Grayscale", note: "Runs 02–03. One channel: the model has to work from shape and texture alone." },
  { key: "aug", label: "Heavy augmentation", note: "Run 04. Colour jitter, Gaussian blur and an elastic warp on top of grayscale." },
  { key: "blur", label: "Blur only", note: "Run 05. Just random Gaussian blur, the one augmentation that survived." },
] as const;

export type Outcome = "right" | "partial" | "wrong" | "missed";

// The first 24 test images of the final run, ground truth vs prediction (threshold 0.75).
export const testResults: { truth: string; pred: string; outcome: Outcome; note?: string }[] = [
  { truth: "caterpillar", pred: "earwig 0.46", outcome: "wrong", note: "Below the 0.75 threshold, so shown in red as the model's best guess." },
  { truth: "weevil", pred: "weevil 1.00", outcome: "right" },
  { truth: "weevil", pred: "weevil 1.00", outcome: "right" },
  { truth: "weevil", pred: "weevil 0.96", outcome: "right" },
  { truth: "weevil", pred: "weevil 1.00", outcome: "right" },
  { truth: "wasp", pred: "beetle 0.91", outcome: "wrong", note: "A wasp clinging to a twig, called a beetle with high confidence." },
  { truth: "ant ×2", pred: "ant 0.67", outcome: "partial", note: "Found one of two tiny ants, below the threshold." },
  { truth: "snail", pred: "snail 1.00", outcome: "right" },
  { truth: "grasshopper", pred: "grasshopper 0.93", outcome: "right" },
  { truth: "caterpillar", pred: "nothing", outcome: "missed", note: "No box at all. The same photo appears again as image 21." },
  { truth: "slug", pred: "earthworm 0.95", outcome: "wrong", note: "Long, dark, legless: in grayscale a slug and an earthworm share a silhouette." },
  { truth: "caterpillar", pred: "snail 0.99", outcome: "wrong", note: "A dark, glossy, segmented body. Without colour it reads as a shell." },
  { truth: "caterpillar ×2", pred: "caterpillar ×2 1.00", outcome: "right" },
  { truth: "earthworm ×3", pred: "earthworm 0.91", outcome: "partial", note: "One worm of three found." },
  { truth: "snail", pred: "snail 0.95", outcome: "right" },
  { truth: "earthworm", pred: "snail 0.83", outcome: "wrong", note: "The labelled worm is a sliver on the table. The model boxed the person looking at it." },
  { truth: "caterpillar", pred: "caterpillar 0.90", outcome: "right" },
  { truth: "weevil", pred: "weevil 1.00", outcome: "right" },
  { truth: "beetle", pred: "caterpillar 0.72", outcome: "wrong", note: "A small beetle on a daisy. The model boxed the whole flower head." },
  { truth: "weevil", pred: "weevil 1.00", outcome: "right" },
  { truth: "caterpillar", pred: "nothing", outcome: "missed", note: "Identical to image 10, a duplicate in the test split." },
  { truth: "wasp", pred: "wasp 0.97", outcome: "right" },
  { truth: "bee", pred: "bee 1.00", outcome: "right" },
  { truth: "ant", pred: "ant 1.00", outcome: "right" },
];

// The six demo images with EigenCAM maps (final model, notebook "Demo" section).
export const camSamples: { truth: string; pred: string; ok: boolean; note: string }[] = [
  { truth: "slug", pred: "earwig 0.72", ok: false, note: "Wrong label, right place: the attention traces the slug's body exactly." },
  { truth: "moth", pred: "moth 1.00", ok: true, note: "Attention fills the wing, the moth's most distinctive shape." },
  { truth: "earwig", pred: "earwig 1.00", ok: true, note: "A thin vertical streak that follows the body and ignores the grass blades around it." },
  { truth: "grasshopper", pred: "grasshopper 0.99", ok: true, note: "Focused on the head and thorax, not the grass stems that cross the frame." },
  { truth: "wasp", pred: "wasp 0.98", ok: true, note: "The striped abdomen lights up most: the feature that says wasp." },
  { truth: "grasshopper", pred: "wasp 0.83", ok: false, note: "It locks onto the big compound eye and striped thorax, and calls it a wasp." },
];
