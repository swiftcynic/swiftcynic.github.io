import type { Metadata } from "next";
import Link from "next/link";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import ReadingProgress from "@/components/case-study/ReadingProgress";
import PestGuess from "@/components/crop-pests/PestGuess";
import ClassBalance from "@/components/crop-pests/ClassBalance";
import BatchTabs from "@/components/crop-pests/BatchTabs";
import ExperimentCurves from "@/components/crop-pests/ExperimentCurves";
import SpeedAccuracy from "@/components/crop-pests/SpeedAccuracy";
import BigRun from "@/components/crop-pests/BigRun";
import ResultsGrid from "@/components/crop-pests/ResultsGrid";
import CamWipe from "@/components/crop-pests/CamWipe";
import { site } from "@/data/site";
import { colabUrl, datasetUrl, repoUrl, runs } from "@/data/crop-pests";
import "../piece-rates/case-study.css";
import "./crop-pests.css";
import RollText from "@/components/RollText";

export const metadata: Metadata = {
  title: `What does a pest detector look at? | ${site.fullName}`,
  description:
    "Five Faster R-CNN experiments on 12 kinds of crop pest: RGB vs grayscale, ResNet vs MobileNet, augmentation, a 50-epoch run, and attention maps of what the model really sees.",
};

const stats = [
  { fig: "12", tone: "ink", note: "pest classes, from ants and earwigs to slugs and weevils" },
  { fig: "0.63", tone: "roy", note: "best validation mAP@50, from the final MobileNetV3 model" },
  { fig: "2.5×", tone: "roy", note: "faster inference with MobileNetV3 than ResNet-50, and more accurate" },
  { fig: "30", tone: "ink", note: "training epochs that lowered the loss but didn't improve the model" },
];

const pipeline = ["Kaggle · YOLO labels", "COCOConverter", "COCO JSON", "get_data_loaders", "get_model", "train + COCO eval", "get_predictions", "plot_images"];

const snippet = `from utils.coco import COCOConverter
from utils.coco_utils import get_data_loaders
from utils.engine import get_model, train, get_predictions
from utils.ploter import plot_images

# YOLO labels -> COCO JSON, keeping 10% for a quick run
COCOConverter(DATASET_DIR_PATH, DATASET_DIR_PATH,
              keep_ratio=0.1).convert_to_coco()
train_loader = get_data_loaders(train_dir, train_json,
                                transforms, batch_size=16)

# Pre-trained detector, new head for 12 pests
model = get_model(fasterrcnn_mobilenet_v3_large_fpn,
                  MobileNetWeights.DEFAULT, num_classes=12)
train(model, optimizer, train_loader, valid_loader,
      device=DEVICE, num_epochs=10)

preds = get_predictions(model, test_images, threshold=0.75)
plot_images(test_images, preds)`;

export default function CropPestsPost() {
  return (
    <>
      <ScrollToTop />
      <TopNav />
      <ReadingProgress />
      <main className="cs pd">
        {/* ---------------------------------------------------------------- Hero */}
        <section className="hero band-white cs-hero">
          <div className="container">
            <Link href="/#writing" className="crumb">
              ← All writing
            </Link>
            <span className="eyebrow">Notebook · Computer vision</span>
            <h1 className="t-display cs-title">
              <span className="lead-red">What does a pest detector actually look at?</span> I ran five experiments to find out while teaching Faster R-CNN to tell a
              slug from a snail.
            </h1>
            <p className="t-body-lead cs-hero-dek">
              A farmer doesn&apos;t need to know that a leaf has a pest on it. They need to know which pest, and where. I trained an object detector on
              12 kinds of crop pest, changed one thing at a time, and then asked the model to show its working.
            </p>
            <div className="cs-byline">
              <span className="logo-mark">DS</span>
              <div>
                <strong>{site.fullName}</strong>
                <span className="label-mono">10 min read · 7 interactive figures</span>
              </div>
            </div>
            <div className="hero-actions pd-hero-actions">
              <a className="btn btn-primary" href={colabUrl} target="_blank" rel="noreferrer">
                <RollText>Open the notebook in Colab</RollText>
              </a>
              <a className="btn btn-outline-dark" href={repoUrl} target="_blank" rel="noreferrer">
                frcnn-utils on GitHub
              </a>
            </div>
            <div className="cs-stats">
              {stats.map((s) => (
                <div key={s.fig} className={`cs-stat is-${s.tone}`}>
                  <span className="cs-stat-fig">{s.fig}</span>
                  <span className="cs-stat-note">{s.note}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- The problem */}
        <section className="band band-warm">
          <div className="container cs-grid">
            <div className="cs-prose">
              <span className="eyebrow">The problem</span>
              <h2 className="t-heading-section">Why classifying the photo isn&apos;t enough</h2>
              <p>
                An image classifier answers one question: <em>what is in this photo?</em> A detector answers two at once:{" "}
                <strong>what, and where</strong>. That matters in a field. Two ants on a stem are a different problem from one, and a beetle on a
                daisy is not the daisy.
              </p>
              <p>
                I used <strong>Faster R-CNN</strong>, a two-stage detector. A backbone network turns the photo into feature maps, a region proposal
                network suggests boxes that might contain something, and a head classifies each box and tightens its edges. Torchvision ships it
                pre-trained on COCO, so the job is to swap the final layer for our 12 pests and fine-tune.
              </p>
              <p>The question I wanted to answer: which choices actually move the needle on a small budget of data and GPU time?</p>
            </div>
            <PestGuess />
          </div>
        </section>

        {/* ------------------------------------------------------- Part 1: data */}
        <section className="band band-white" id="data">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">01</span>
              <div>
                <span className="eyebrow">Part one · The data</span>
                <h2 className="t-heading-section">Twelve kinds of pest across 13,000 photos</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                The <a href={datasetUrl} target="_blank" rel="noreferrer">AgroPest-12 dataset</a> on Kaggle has 11,502 training, 1,095 validation
                and 546 test images across 12 classes: ant, bee, beetle, caterpillar, earthworm, earwig, grasshopper, moth, slug, snail, wasp and
                weevil. Labels come in YOLO format, one text file of normalised box centres per image.
              </p>
              <p>
                At first glance the classes look balanced. Count boxes instead of photos and a different picture appears.
              </p>
            </div>
            <ClassBalance />
            <div className="cs-prose cs-narrow">
              <p>
                Crowded classes are harder than they look. A model can get the label right and still miss half the ants in the frame, which is
                exactly what happens later in the test images. Before any training, it helps to look at what the network is fed.
              </p>
            </div>
            <BatchTabs />
          </div>
        </section>

        {/* ---------------------------------------------------- Part 2: toolkit */}
        <section className="band band-navy on-dark" id="toolkit">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num is-dark">02</span>
              <div>
                <span className="eyebrow">Part two · The toolkit</span>
                <h2 className="t-heading-section">Five experiments that all ran on one reusable pipeline</h2>
              </div>
            </div>
            <div className="pd-tool-grid">
              <div className="cs-prose pd-on-dark">
                <p>
                  Running five experiments by copy-pasting a training loop is how bugs sneak in. So before training anything I packaged the plumbing
                  into <a href={repoUrl} target="_blank" rel="noreferrer">frcnn-utils</a>, a small library the notebook clones in its first cell.
                </p>
                <ul className="pd-tool-list">
                  <li>
                    <strong>COCOConverter</strong> turns YOLO text labels into COCO JSON, and its <code>keep_ratio</code> subsamples the dataset so
                    quick runs use 10% and the final run 50%.
                  </li>
                  <li>
                    <strong>get_model</strong> loads a pre-trained detector and replaces the box predictor with one sized for 12 pests plus background.
                  </li>
                  <li>
                    <strong>train</strong> warms up the learning rate, logs every loss term, runs a full COCO evaluation after each epoch and saves
                    a checkpoint.
                  </li>
                  <li>
                    <strong>get_predictions</strong> and <strong>plot_images</strong> filter boxes at a confidence threshold and draw them. When
                    nothing clears the bar, the best guess is drawn in red, so weak answers are never hidden.
                  </li>
                </ul>
                <p>
                  Each experiment below is the same dozen lines with one argument changed. <Link href="/projects/frcnn-utils">Read the project page</Link>{" "}
                  for the rest of the library, including distributed training and CUDA, Apple MPS and CPU support.
                </p>
              </div>
              <pre className="pd-code" aria-label="Python example using frcnn-utils">
                <code>{snippet}</code>
              </pre>
            </div>
            <div className="flow pd-flow">
              {pipeline.map((s, i) => (
                <span key={s} className="flow-step">
                  {s}
                  {i < pipeline.length - 1 && <span className="flow-arrow">→</span>}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ Part 3: experiments */}
        <section className="band band-white" id="experiments">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">03</span>
              <div>
                <span className="eyebrow">Part three · The experiments</span>
                <h2 className="t-heading-section">Change one thing at a time</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                Every quick run used the same 10% slice (1,149 training images), 320×320 inputs, SGD with momentum at a learning rate of 0.005, a
                batch of 16 and 10 epochs. Only one setting changed between runs.
              </p>
            </div>
            <div className="pd-runs">
              {runs.map((r) => (
                <div key={r.key} className="pd-run" style={{ ["--run" as string]: r.color }}>
                  <span className="label-mono">Run {r.n}</span>
                  <strong>{r.name}</strong>
                  <span>{r.input}</span>
                  <span>
                    {r.data} · {r.epochs} epochs
                  </span>
                  <span className="pd-run-verdict">{r.verdict}</span>
                </div>
              ))}
            </div>
            <ExperimentCurves />
            <div className="cs-prose cs-narrow">
              <h3 className="t-heading-sm">Colour helped, but I dropped it anyway</h3>
              <p>
                Grayscale was meant to force the network to learn shape and texture instead of leaning on the green of a leaf. On these numbers it
                simply cost accuracy: RGB finished at 0.54 mAP@50 against 0.44 for grayscale. I carried grayscale forward into every later run,
                and it&apos;s the first decision I&apos;d revisit. Several of the final model&apos;s mistakes, a glossy caterpillar called a snail and a
                slug called an earthworm, are exactly the kind colour would settle.
              </p>
              <h3 className="t-heading-sm">The small backbone won outright</h3>
              <p>
                Swapping ResNet-50 for MobileNetV3-Large was supposed to trade accuracy for speed. It didn&apos;t cost any accuracy at all. Its training loss looks
                worse on paper, but loss values aren&apos;t comparable across backbones. The metric that matters went up.
              </p>
            </div>
            <SpeedAccuracy />
            <div className="cs-prose cs-narrow">
              <h3 className="t-heading-sm">Adding more augmentation made the model worse</h3>
              <p>
                Run 04 added colour jitter, random blur and an elastic warp. Look at its batch in Figure 2: the warp turns some insects into
                something closer to a watercolour. With only 1,149 images and 10 epochs, the model spent its budget learning distortions. Its
                mAP@50 dropped from 0.62 to 0.47 and each epoch took three times as long. For the final run I kept only the blur.
              </p>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- Part 4: big run */}
        <section className="band band-warm" id="big-run">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">04</span>
              <div>
                <span className="eyebrow">Part four · The big run</span>
                <h2 className="t-heading-section">The final run used five times the data and five times the epochs</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                With the recipe settled (MobileNetV3, grayscale, blur), run 05 used half the dataset, 5,749 training images, and trained for 50
                epochs. It reached 0.63 mAP@50 and 0.34 mAP@[.50:.95]. That&apos;s barely above run 03, which saw a fifth of the data for a fifth as
                long.
              </p>
              <p className="cs-caveat">
                <strong>Not quite like for like.</strong> Run 05 was scored on a larger validation slice (547 images instead of 109), so its
                numbers are steadier, and a few hundredths either way are noise.
              </p>
            </div>
            <BigRun />
            <div className="cs-prose cs-narrow">
              <p>
                Recall tells the same story more sharply: it peaked at epoch 10 and drifted down from there. Early stopping on validation mAP
                would have saved over an hour of GPU time and given a slightly better model.
              </p>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- Part 5: results */}
        <section className="band band-white" id="results">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">05</span>
              <div>
                <span className="eyebrow">Part five · The results</span>
                <h2 className="t-heading-section">Where a 0.63 model goes wrong</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                A single mAP number hides the shape of the errors. So here are the first 24 test images from the final model, unfiltered. Weevils,
                bees and snails are nearly solved. The trouble sits in three places: <strong>look-alikes</strong> without colour (slug and
                earthworm, caterpillar and snail), <strong>tiny objects</strong> (the model scored 0.000 AP on small boxes) and{" "}
                <strong>busy scenes</strong> where it finds one bug of several.
              </p>
            </div>
            <ResultsGrid />
          </div>
        </section>

        {/* ---------------------------------------------- Part 6: explainability */}
        <section className="band band-stone" id="attention">
          <div className="container">
            <div className="cs-part">
              <span className="cs-part-num">06</span>
              <div>
                <span className="eyebrow">Part six · Explainable AI</span>
                <h2 className="t-heading-section">The model often found the right place but gave it the wrong name</h2>
              </div>
            </div>
            <div className="cs-prose cs-narrow">
              <p>
                When a detector is wrong, there are two very different failures. It can look at the wrong thing, or look at the right thing and
                misname it. Attention maps tell them apart. I used <strong>EigenCAM</strong>, which needs no gradients and works on any backbone,
                to project what the network focused on back onto each image.
              </p>
            </div>
            <CamWipe />
            <div className="cs-prose cs-narrow">
              <p>
                Both mistakes here are naming errors, not looking errors. The slug is outlined perfectly and called an earwig. The grasshopper&apos;s
                attention sits on its eye and striped thorax, features it shares with a wasp in grayscale. That&apos;s good news: the localisation
                half of the model works, and the fix belongs in the classifier and the data, not the region proposals.
              </p>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Conclusion */}
        <section className="band band-warm">
          <div className="container cs-grid">
            <div className="cs-prose">
              <span className="eyebrow">What I learned</span>
              <h2 className="t-heading-section">Measure first, and only then spend the GPU time</h2>
              <p>
                The biggest win was the cheapest change: a lighter backbone that trained twice as fast and scored higher. The most expensive change,
                50 epochs on five times the data, added about one point. The decisions that hurt, grayscale and heavy augmentation, sounded sensible
                and only showed up as mistakes because every run was evaluated the same way.
              </p>
              <p>If I picked this up again, the next run would be:</p>
              <ul className="cs-defs">
                <li>
                  <strong>MobileNetV3 on RGB</strong>, to test whether colour fixes the slug, earthworm and snail confusions.
                </li>
                <li>
                  <strong>Early stopping</strong> on validation mAP at around 15–20 epochs.
                </li>
                <li>
                  <strong>Larger inputs or tiling</strong> for the small pests that currently score zero.
                </li>
                <li>
                  <strong>A duplicate check across splits</strong>, since the same caterpillar photo appears twice in the test sample.
                </li>
              </ul>
            </div>
            <aside className="cs-method">
              <span className="label-mono">How this was made</span>
              <ul>
                <li>Trained in Google Colab on one GPU with PyTorch, torchvision&apos;s Faster R-CNN and pre-trained COCO weights.</li>
                <li>Every metric comes from the COCO evaluation the notebook prints after each epoch. The charts plot those logs directly.</li>
                <li>Figure 1&apos;s class counts were read from the notebook&apos;s bar chart. Their total matches the converter&apos;s printed 7,551 boxes.</li>
                <li>All photos, boxes and attention maps are notebook outputs, cropped but otherwise unedited.</li>
                <li>
                  Data loading, training, evaluation and plotting use my{" "}
                  <a href={repoUrl} target="_blank" rel="noreferrer">
                    frcnn-utils
                  </a>{" "}
                  library.
                </li>
              </ul>
              <span className="label-mono" style={{ marginTop: 16 }}>
                Links
              </span>
              <ol className="cs-refs">
                <li>
                  <a href={colabUrl} target="_blank" rel="noreferrer">
                    The full notebook on Google Colab
                  </a>
                </li>
                <li>
                  <a href={repoUrl} target="_blank" rel="noreferrer">
                    swiftcynic/frcnn-utils on GitHub
                  </a>
                </li>
                <li>
                  <a href={datasetUrl} target="_blank" rel="noreferrer">
                    AgroPest-12 crop pests dataset, Kaggle (MIT licence)
                  </a>
                </li>
                <li>
                  Ren, S., He, K., Girshick, R. and Sun, J. (2015). Faster R-CNN: Towards real-time object detection with region proposal networks.{" "}
                  <em>NeurIPS</em>.
                </li>
                <li>
                  Muhammad, M. B. and Yeasin, M. (2020). Eigen-CAM: Class activation map using principal components. <em>IJCNN</em>.
                </li>
              </ol>
            </aside>
          </div>
        </section>

        <section className="band band-white">
          <div className="container">
            <div className="cta-panel cs-cta">
              <h2 className="t-display">Good models come from honest experiments.</h2>
              <p>Change one thing, measure it the same way every time, and look at the mistakes, not just the score.</p>
              <div className="cta-actions">
                <Link className="btn btn-primary btn-lg" href="/projects/frcnn-utils">
                  <RollText>See frcnn-utils</RollText>
                </Link>
                <Link className="btn btn-outline-dark btn-lg" href="/#projects">
                  All projects
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
