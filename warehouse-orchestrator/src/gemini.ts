// CarphaCom Digital Twin :Grok (xAI) AI Integration
// Uses Grok for real-time robot routing, warehouse copilot, and analysis

import type { WarehouseState, FulfillmentTask, Robot, Position, Zone } from './warehouse.js';

// ═══════════════════════════════════════════════════════════
// GROK AI SERVICE (xAI :OpenAI-compatible API)
// ═══════════════════════════════════════════════════════════

interface GrokMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface GrokResponse {
  choices?: { message?: { content?: string } }[];
}

export class GeminiService {
  private apiKey: string;
  private baseUrl = 'https://api.x.ai/v1/chat/completions';
  private enabled = false;

  constructor(apiKey?: string) {
    const key = apiKey || process.env.XAI_API_KEY || process.env.GEMINI_API_KEY || '';
    if (key) {
      this.apiKey = key;
      this.enabled = true;
      console.log('🤖 Grok AI initialized (xAI Vision + Chat)');
    } else {
      this.apiKey = '';
      console.log('⚠️  AI disabled (no API key). Set XAI_API_KEY env var.');
    }
  }

  isEnabled(): boolean { return this.enabled; }

  private async callGrok(messages: GrokMessage[], model = 'grok-3-mini-fast', maxTokens = 1024): Promise<string> {
    try {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: maxTokens,
          temperature: 0.3,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Grok API error ${res.status}: ${errorText}`);
      }

      const data = await res.json() as GrokResponse;
      return data?.choices?.[0]?.message?.content || '';
    } catch (error) {
      console.error('Grok API call error:', error);
      return '';
    }
  }

  // ─────────────────────────────────────────────────────
  // Robot Route Optimization
  // ─────────────────────────────────────────────────────

  async optimizePickingRoute(
    robot: Robot,
    items: { productName: string; slotPosition: Position; zoneId: string }[],
    warehouseLayout: Zone[]
  ): Promise<{ optimizedOrder: number[]; reasoning: string }> {
    if (!this.enabled) {
      return { optimizedOrder: items.map((_, i) => i), reasoning: 'AI disabled :using default order' };
    }

    try {
      const prompt = `You are a warehouse robot route optimizer. Given a robot position and items to pick, determine the optimal picking order to minimize travel distance.

Robot current position: (${robot.position.x}, ${robot.position.y})
Robot battery: ${robot.battery}%

Items to pick:
${items.map((item, i) => `${i}: "${item.productName}" at position (${item.slotPosition.x}, ${item.slotPosition.y}) in ${item.zoneId}`).join('\n')}

Warehouse zones:
${warehouseLayout.filter(z => z.type === 'SHELF').map(z => `${z.name}: (${z.bounds.x},${z.bounds.y}) size ${z.bounds.w}x${z.bounds.h}`).join('\n')}

Respond with JSON only: { "optimizedOrder": [indices], "reasoning": "brief explanation" }`;

      const text = await this.callGrok([{ role: 'user', content: prompt }]);
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('Grok route optimization error:', error);
    }

    return { optimizedOrder: items.map((_, i) => i), reasoning: 'Fallback :sequential order' };
  }

  // ─────────────────────────────────────────────────────
  // Task Priority Scoring
  // ─────────────────────────────────────────────────────

  async prioritizeTasks(
    tasks: FulfillmentTask[],
    robots: Robot[]
  ): Promise<{ taskPriorities: { taskId: string; priority: number; assignToRobot?: string }[]; reasoning: string }> {
    if (!this.enabled || tasks.length === 0) {
      return { taskPriorities: tasks.map(t => ({ taskId: t.id, priority: 1 })), reasoning: 'No AI or no tasks' };
    }

    try {
      const prompt = `As a warehouse AI, prioritize these fulfillment tasks and optionally assign them to available robots.

Tasks:
${tasks.map(t => `- ID: ${t.id.slice(0, 8)}, Items: ${t.items.length}, Status: ${t.status}, Age: ${Math.round((Date.now() - t.createdAt) / 1000)}s`).join('\n')}

Available Robots:
${robots.map(r => `- ${r.name}: status=${r.status}, battery=${r.battery}%, pos=(${r.position.x},${r.position.y})`).join('\n')}

Respond with JSON only: { "taskPriorities": [{ "taskId": "...", "priority": 1-10, "assignToRobot": "robot-id or null" }], "reasoning": "brief" }`;

      const text = await this.callGrok([{ role: 'user', content: prompt }]);
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('Grok priority error:', error);
    }

    return { taskPriorities: tasks.map(t => ({ taskId: t.id, priority: 1 })), reasoning: 'Fallback' };
  }

  // ─────────────────────────────────────────────────────
  // Warehouse Copilot Chat
  // ─────────────────────────────────────────────────────

  async warehouseCopilot(
    question: string,
    state: WarehouseState
  ): Promise<string> {
    if (!this.enabled) {
      return 'AI copilot is disabled. Please set the XAI_API_KEY environment variable.';
    }

    try {
      const stateSnapshot = {
        tick: state.tick,
        robots: state.robots.map(r => ({
          name: r.name,
          status: r.status,
          battery: Math.round(r.battery),
          position: r.position,
          carrying: r.itemsCarried,
        })),
        metrics: state.metrics,
        activeTasks: state.tasks.filter(t => t.status !== 'COMPLETED').map(t => ({
          orderId: t.orderId,
          orderNumber: t.orderNumber,
          status: t.status,
          items: t.items.length,
          pickedItems: t.items.filter(i => i.picked).length,
        })),
        zones: state.zones.map(z => ({ name: z.name, type: z.type, category: z.category })),
      };

      const messages: GrokMessage[] = [
        {
          role: 'system',
          content: 'You are the AI Copilot for AItron Digital Twin, a warehouse robotics digital twin system. Answer in a helpful and concise manner. Provide actionable insights, performance analysis, or recommendations. Keep response under 300 words.'
        },
        {
          role: 'user',
          content: `Current Warehouse State:\n${JSON.stringify(stateSnapshot, null, 2)}\n\nUser Question: ${question}`
        }
      ];

      return await this.callGrok(messages, 'grok-3-mini-fast', 512);
    } catch (error) {
      console.error('Grok copilot error:', error);
      return `Error communicating with AI: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }

  // ─────────────────────────────────────────────────────
  // Performance Report Generation
  // ─────────────────────────────────────────────────────

  async generatePerformanceReport(state: WarehouseState): Promise<string> {
    if (!this.enabled) return 'AI disabled';

    try {
      const prompt = `Generate a brief warehouse performance report for AItron Digital Twin.

Metrics:
- Total Orders: ${state.metrics.totalOrders}
- Completed: ${state.metrics.completedOrders}
- Active: ${state.metrics.activeOrders}
- Avg Fulfillment Time: ${state.metrics.avgFulfillmentTime}s
- Robot Utilization: ${state.metrics.robotUtilization}%
- Items Picked/Hour: ${state.metrics.itemsPickedPerHour}
- Simulation Tick: ${state.tick}

Robots:
${state.robots.map(r => `${r.name}: ${r.status}, battery ${Math.round(r.battery)}%`).join('\n')}

Generate a 3-paragraph performance report with: (1) current status summary, (2) efficiency analysis, (3) optimization recommendations. Use professional tone.`;

      return await this.callGrok([{ role: 'user', content: prompt }], 'grok-3-mini-fast', 512);
    } catch (error) {
      return `Report generation failed: ${error instanceof Error ? error.message : 'Unknown'}`;
    }
  }

  // ─────────────────────────────────────────────────────
  // Anomaly Detection (rule-based, no API call)
  // ─────────────────────────────────────────────────────

  async detectAnomalies(state: WarehouseState): Promise<{ anomalies: string[]; severity: 'low' | 'medium' | 'high' }> {
    const anomalies: string[] = [];

    const lowBatteryRobots = state.robots.filter(r => r.battery < 20 && r.status !== 'CHARGING');
    if (lowBatteryRobots.length > 0) {
      anomalies.push(`${lowBatteryRobots.length} robot(s) with critically low battery`);
    }

    const stuckRobots = state.robots.filter(r => r.status === 'MOVING' && r.path.length === 0);
    if (stuckRobots.length > 0) {
      anomalies.push(`${stuckRobots.length} robot(s) stuck without path`);
    }

    const oldTasks = state.tasks.filter(t => t.status === 'QUEUED' && Date.now() - t.createdAt > 60000);
    if (oldTasks.length > 0) {
      anomalies.push(`${oldTasks.length} orders waiting > 60s for fulfillment`);
    }

    if (state.metrics.robotUtilization < 20 && state.metrics.activeOrders > 0) {
      anomalies.push('Low robot utilization despite active orders');
    }

    const severity = anomalies.length > 3 ? 'high' : anomalies.length > 1 ? 'medium' : 'low';
    return { anomalies, severity };
  }

  // ─────────────────────────────────────────────────────
  // Fast Command Parsing
  // ─────────────────────────────────────────────────────

  async parseCommand(prompt: string): Promise<string> {
    if (!this.enabled) return '{"action":"chat","response":"AI disabled"}';
    try {
      const text = await this.callGrok([{ role: 'user', content: prompt }], 'grok-3-mini-fast', 256);
      return text || '{"action":"chat","response":"Command parsing failed"}';
    } catch (error) {
      console.error('Grok parseCommand error:', error);
      return '{"action":"chat","response":"Command parsing failed"}';
    }
  }

  // ─────────────────────────────────────────────────────
  // Audio Transcription (placeholder :Grok doesn't support audio yet)
  // ─────────────────────────────────────────────────────

  async transcribeAudio(audioBase64: string, mimeType: string): Promise<string> {
    if (!this.enabled) return '';
    // Grok doesn't have native audio transcription; return placeholder
    console.log('🎤 Audio transcription requested :not supported by Grok yet');
    return 'SILENT';
  }
}
