import type { FastifyInstance } from "fastify";

export async function orchestratorRoutes(
  fastify: FastifyInstance,
  _opts: { container: unknown }
) {
  // POST /store/orchestrator/voice-command :Receive voice commands
  fastify.post("/orchestrator/voice-command", async (request, reply) => {
    try {
      const { command, language } = request.body as { command: string, language?: string };
      console.log(`[Orchestrator] Received voice command: ${command}`);

      // Simulate LLM parsing for intent
      const isMoveIntent = command.toLowerCase().includes("move") || command.toLowerCase().includes("mueve");
      const action = isMoveIntent ? "MOVE_ROBOT" : "UNKNOWN_INTENT";

      // Forward to localhost:4000 (Digital Twin simulation)
      try {
        await fetch("http://localhost:4000/api/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, command })
        });
      } catch (err) {
        console.log("[Orchestrator] Note: localhost:4000 not responding. Skipping forward.");
      }

      // Generate response back to user
      const isSpanish = language?.startsWith('es') || command.toLowerCase().includes("mueve");
      const responseText = isSpanish
        ? `Ejecutando comando en el gemelo digital: ${action}`
        : `Executing command in digital twin: ${action}`;

      return {
        success: true,
        action,
        reply: responseText
      };
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ success: false, message: "Internal Server Error" });
    }
  });

  // POST /store/orchestrator/hazard-scan :Process warehouse hazard images
  fastify.post("/orchestrator/hazard-scan", async (request, reply) => {
    try {
      const { imageBase64 } = request.body as { imageBase64: string };
      if (!imageBase64) {
        return reply.status(400).send({ success: false, message: "Missing imageBase64 in body" });
      }

      console.log(`[Orchestrator] Received hazard scan request`);

      const apiKey = process.env.XAI_API_KEY;
      if (!apiKey || apiKey === "your_xai_api_key_here") {
        console.warn("[Orchestrator] XAI_API_KEY not configured. Simulating response.");
        // Simulate response for testing without API key
        return {
          success: true,
          analysis: {
            detected: true,
            hazard_type: "Simulated Spill",
            location: "Aisle 3",
            recommended_action: "DISPATCH_CLEANER_ROBOT"
          }
        };
      }

      const prompt = `Analyze this warehouse image for hazards (spills, blocked paths). 
      Return strictly valid JSON with the following keys:
      "detected": boolean,
      "hazard_type": string or null,
      "location": string or null,
      "recommended_action": string or null`;

      // Call Grok Vision API
      const grokRes = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "grok-vision-beta",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: imageBase64 } }
              ]
            }
          ],
          response_format: { type: "json_object" }
        })
      });

      if (!grokRes.ok) {
        const errorText = await grokRes.text();
        throw new Error(`Grok API Error: ${grokRes.status} ${errorText}`);
      }

      const grokData = (await grokRes.json()) as any;
      const content = grokData?.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error(`Unexpected Grok API response structure: ${JSON.stringify(grokData)}`);
      }
      let analysis;
      try {
        analysis = JSON.parse(content);
      } catch (e) {
        console.error("Failed to parse Grok JSON:", content);
        analysis = { detected: false, hazard_type: null, location: null, recommended_action: null };
      }

      // If hazard detected, notify the orchestrator to dispatch a robot
      if (analysis.detected && analysis.recommended_action) {
        try {
          await fetch("http://localhost:4000/api/execute", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: analysis.recommended_action,
              location: analysis.location,
              hazard: analysis.hazard_type
            })
          });
        } catch (err) {
          console.log("[Orchestrator] Note: localhost:4000 not responding. Skipping forward.");
        }
      }

      return {
        success: true,
        analysis
      };

    } catch (error) {
      console.error("[Orchestrator] Hazard scan error:", error);
      return reply.status(500).send({ success: false, message: "Internal Server Error during hazard scan" });
    }
  });
}
