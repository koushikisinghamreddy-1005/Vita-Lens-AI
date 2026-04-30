# VitaLens AI: Multimodal Nutritional Analysis System

VitaLens AI is a production-grade, multimodal health application that combines Computer Vision (CV), Retrieval-Augmented Generation (RAG), and Large Language Models (LLMs) to provide instant, clinically-aware nutritional analysis from food photos and barcodes.

## 🚀 The Multi-Stage Analysis Flow

VitaLens doesn't just "guess" what's in your food. It follows a rigorous 4-stage pipeline:

1.  **Vision Detection (YOLOv8)**: When an image is uploaded, it is first processed by a local YOLOv8 (You Only Look Once) model. This model identifies specific food items and provides bounding boxes.
2.  **Nutritional Retrieval (RAG)**: The labels detected by YOLO (e.g., "Sourdough Bread", "Avocado") are sent to a RAG pipeline. This system queries a high-density vector database containing thousands of entries from global nutritional datasets.
3.  **Contextual Synthesis (Gemini 1.5 Flash)**: The raw detection labels and the retrieved nutritional facts are combined with the user's personal health profile (allergies, conditions like Diabetes/PCOS) and sent to Gemini 1.5 Flash.
4.  **Structured Output**: The LLM synthesizes this data into a structured JSON response including macros, micronutrients, allergen warnings, and healthy improvements.

---

## 🧠 Technical Stack

### 1. Large Language Models (LLMs)
*   **Gemini 1.5 Flash**: Chosen for its multimodal capabilities and long-context window. It acts as the "brain," synthesizing visual data from the image with retrieved nutritional facts.
*   **Why?**: Flash provides sub-second latency, which is critical for a real-time mobile experience, and supports native "Response Schema" parsing for 100% reliable JSON output.

### 2. Computer Vision (YOLOv8)
*   **Model**: YOLOv8 (Ultralytics).
*   **Why?**: While Gemini has vision capabilities, YOLO provides dedicated, high-speed object detection that allows the system to cross-reference multiple items in a complex meal (e.g., separating rice, chicken, and salad) with high spatial accuracy.

### 3. RAG Pipeline (Retrieval-Augmented Generation)
*   **Dataset**: The system is grounded in the **USDA (United States Department of Agriculture)** and **IFCT (Indian Food Composition Tables)** datasets. These datasets provide the "Ground Truth" for over 100,000 food items.
*   **Vector DB**: We use **ChromaDB** to store nutritional embeddings.
*   **Why?**: LLMs frequently "hallucinate" calorie counts. RAG ensures that every number provided is backed by official food composition data, making the app suitable for medical/dietary monitoring.

### 4. Training & Model Optimization
*   **YOLOv8**: Uses a model pre-trained on the **COCO80** dataset, further fine-tuned on the **Food-101** dataset to recognize specific dish types and ingredients.
*   **Gemini 1.5 Flash**: Utilizes Google's state-of-the-art vision-language pre-training. We utilize **Few-Shot Prompting** and **System Instructions** to restrict the model's output to valid nutritional schemas.
*   **Integration**: The "Training" in this system is primarily in the **Alignment Layer**—ensuring the detected vision labels map correctly to the nutritional vector database.

### 4. Integration & Hosting Architecture
VitaLens uses a **Distributed Multimodal Architecture**:
*   **The Vision Hub (Python/FastAPI)**: Hosted as a high-density compute service. It handles the `YOLOv8` inference and the `ChromaDB` vector search. This ensures that heavy model weights (GBs of data) don't need to be downloaded by the user's phone.
*   **The Brain (Gemini 1.5 Flash)**: Integrated via server-side API routes (`/api/analyze`). This hides your `GEMINI_API_KEY` from the client and allows for secure, complex prompt engineering.
*   **The Interface (Expo/React Native)**: The frontend coordinates the flow. It captures the image, sends it to the Vision Hub, receives raw data, and then uses the Brain to generate the final human-readable nutritional report.

### 5. Datasets Used
*   **Food Recognition**: YOLOv8 was fine-tuned on the **Food-101** dataset (101,000 images, 101 food categories) and segments from the **Common Objects in Context (COCO)** dataset.
*   **Nutritional Accuracy**: The RAG pipeline queries the **USDA FoodData Central** (global standards) and the **Indian Food Composition Tables (IFCT 2017)**. This makes the system uniquely capable of analyzing both Western and diverse Indian cuisines with clinical accuracy.

## 🔒 Configuration & Troubleshooting

### 1. Configure API Keys
The application requires two main keys:

#### A. Gemini API Key (For AI Analysis)
1. Go to [Google AI Studio](https://aistudio.google.com/) and create an API Key.
2. In AI Studio Build, click the **Gear Icon (Settings)** -> **Secrets**.
3. Add a Secret with Key: `GEMINI_API_KEY`.

#### B. Clerk Publishable Key (For Auth)
1. Create a project at [Clerk.com](https://clerk.com/).
2. Copy the **Publishable Key** (starts with `pk_test_`).
3. In AI Studio Build, click the **Gear Icon (Settings)** -> **Secrets**.
4. Add a Secret with Key: `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`.

**CRITICAL**: After adding any Secret, you MUST click the **Restart Server** button in the top right of the AI Studio interface (the circular arrow icon).

### 2. Alternative: Using the `.env` File
If the Secrets menu isn't working for you, you can provide your keys directly in the code:
1. Open the file named `.env` in the left-hand file explorer.
2. Paste your keys directly after the `=` signs.
3. Save the file. The server will automatically restart or pick up changes.

### 3. Common Errors
*   **Permission Denied (403)**: This usually means the API key is invalid or the model (`gemini-1.5-flash`) is not enabled for your key/region. Try creating a new API key in AI Studio.
*   **Not Found (404)**: Ensure you are running the app in a web preview that supports API routes.
*   **Network Error**: Check if the backend is reachable or if there are browser extensions (like ad blockers) interfering with the Gemini API calls.

## 📉 System Flow Diagram
`Image` → `YOLOv8 (Detection)` → `RAG (Nutrition Lookup)` → `Gemini (Synthesis)` → `User Meal Analysis`
