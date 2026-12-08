let classifier;

export async function identifyFood(file) {
  if (!classifier) {
    const moduleUrl = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2';
    classifier = import(/* @vite-ignore */ moduleUrl)
      .then(({ pipeline }) => pipeline('image-classification', 'onnx-community/swin-finetuned-food101-ONNX', { device: 'wasm', dtype: 'q8' }))
      .catch(error => { classifier = undefined; throw error; });
  }
  const run = await classifier;
  const imageUrl = URL.createObjectURL(file);
  try {
    const predictions = await run(imageUrl, { top_k: 3 });
    return predictions.map(result => result.label.replaceAll('_', ' ').toLowerCase());
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
