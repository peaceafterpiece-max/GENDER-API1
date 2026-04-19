export default async function handler(req, res) {
  // Enable CORS
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    const { name } = req.query;

    // Validate name
    if (!name) {
      return res.status(400).json({
        status: "error",
        message: "Name parameter is required",
      });
    }

    if (typeof name !== "string") {
      return res.status(422).json({
        status: "error",
        message: "Name must be a string",
      });
    }

    // Call Genderize API
    const response = await fetch(
      `https://api.genderize.io?name=${name}`
    );

    const data = await response.json();

    // Edge case handling
    if (!data.gender || data.count === 0) {
      return res.status(200).json({
        status: "error",
        message: "No prediction available for the provided name",
      });
    }

    // Process data
    const gender = data.gender;
    const probability = data.probability;
    const sample_size = data.count;

    const is_confident =
      probability >= 0.7 && sample_size >= 100;

    const processed_at = new Date().toISOString();

    // Final response
    return res.status(200).json({
      status: "success",
      data: {
        name,
        gender,
        probability,
        sample_size,
        is_confident,
        processed_at,
      },
    });

  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
}