import { Router, Request, Response } from 'express';
import type { NetworkTopology } from '../../../src/types';
import { calculateSubnet, calculateVLSM, analyzeIP } from '../../../src/utils/subnetCalculator';
import { simulatePacketTrace } from '../../../src/utils/networkSimulator';
import { runDiagnostics } from '../../../src/utils/diagnosticEngine';
import { evaluateTopologyDesign } from '../../../src/utils/designScorer';
import { executeSimulatedCommand } from '../../../src/utils/terminalSimulator';
import { PROTOCOLS_DATA } from '../../../src/data/protocolsData';
import { LABS_DATA } from '../../../src/data/labsData';
import { QUIZZES_DATA } from '../../../src/data/quizzesData';
import { CHALLENGES_DATA } from '../../../src/data/challengesData';
import { PRESET_TOPOLOGIES } from '../../../src/data/topologiesData';
import { ACHIEVEMENTS_DATA } from '../../../src/data/achievementsData';

const apiRouter = Router();

function isTopologyInput(value: unknown): value is NetworkTopology {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.id === 'string'
    && typeof candidate.name === 'string'
    && typeof candidate.createdAt === 'string'
    && typeof candidate.updatedAt === 'string'
    && Array.isArray(candidate.devices)
    && Array.isArray(candidate.connections);
}

function internalError(res: Response, code: string) {
  return res.status(500).json({
    success: false,
    error: { code, message: 'The request could not be completed. Please try again later.' }
  });
}

function invalidInput(res: Response, message: string) {
  return res.status(400).json({
    success: false,
    error: { code: 'INVALID_INPUT', message }
  });
}

// Health Check
apiRouter.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'operational',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      platform: 'NET-LAB Interactive Networking Platform',
      creator: 'Sandesh Bajgai'
    }
  });
});

// --- TOOLS / CALCULATORS ---
apiRouter.post('/tools/subnet', (req: Request, res: Response) => {
  try {
    const { ip, cidr } = req.body;
    if (typeof ip !== 'string' || !ip.trim()) return invalidInput(res, 'A valid IPv4 address string is required.');
    if (cidr !== undefined && typeof cidr !== 'number' && typeof cidr !== 'string') return invalidInput(res, 'CIDR must be a number or dotted-decimal subnet mask.');
    const result = calculateSubnet(ip, cidr !== undefined ? cidr : 24);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, error: { code: 'CALCULATION_ERROR', message: err.message } });
  }
});

apiRouter.post('/tools/vlsm', (req: Request, res: Response) => {
  try {
    const { baseNetwork, baseCidr, subnets } = req.body;
    if (typeof baseNetwork !== 'string' || !baseNetwork.trim() || !Array.isArray(subnets) || subnets.length === 0) return invalidInput(res, 'Base network and a non-empty subnet requirements array are required.');
    if (subnets.some((item: unknown) => !item || typeof item !== 'object' || typeof (item as Record<string, unknown>).name !== 'string' || typeof (item as Record<string, unknown>).hostsNeeded !== 'number' || !Number.isFinite((item as Record<string, number>).hostsNeeded) || (item as Record<string, number>).hostsNeeded <= 0)) return invalidInput(res, 'Each subnet requirement needs a name and a positive numeric hostsNeeded value.');
    const effectiveBaseCidr = baseCidr ?? 24;
    if (typeof effectiveBaseCidr !== 'number' || !Number.isInteger(effectiveBaseCidr)) return invalidInput(res, 'Base CIDR must be an integer.');
    const results = calculateVLSM(baseNetwork, effectiveBaseCidr, subnets);
    res.json({ success: true, data: results });
  } catch (err: any) {
    res.status(400).json({ success: false, error: { code: 'VLSM_ERROR', message: err.message } });
  }
});

apiRouter.get('/tools/ip-analyzer', (req: Request, res: Response) => {
  try {
    const ip = req.query.ip;
    if (typeof ip !== 'string' || !ip.trim()) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_INPUT', message: 'IP query parameter required.' } });
    }
    const analysis = analyzeIP(ip);
    res.json({ success: true, data: analysis });
  } catch (err: any) {
    res.status(400).json({ success: false, error: { code: 'ANALYSIS_ERROR', message: err.message } });
  }
});

// --- PACKET SIMULATION ---
apiRouter.post('/simulation/trace', (req: Request, res: Response) => {
  try {
    const { topology, source, destination, protocol, port } = req.body;
    if (!isTopologyInput(topology) || typeof source !== 'string' || !source.trim() || typeof destination !== 'string' || !destination.trim()) return invalidInput(res, 'A valid topology, source device name, and destination device name are required.');
    const effectivePort = port ?? 80;
    if (typeof effectivePort !== 'number' || !Number.isInteger(effectivePort) || effectivePort < 1 || effectivePort > 65535) return invalidInput(res, 'Port must be an integer between 1 and 65535.');
    const allowedProtocols = ['ICMP', 'HTTP', 'HTTPS', 'DNS', 'SSH'] as const;
    const effectiveProtocol = typeof protocol === 'string' ? protocol.toUpperCase() : protocol === undefined ? 'ICMP' : '';
    if (!allowedProtocols.includes(effectiveProtocol as typeof allowedProtocols[number])) return invalidInput(res, 'Protocol must be one of the supported simulation protocols.');
    const result = simulatePacketTrace(topology, source, destination, effectiveProtocol as typeof allowedProtocols[number], effectivePort);
    res.json({ success: true, data: result });
  } catch (err: any) {
    internalError(res, 'SIMULATION_ERROR');
  }
});

// --- DIAGNOSTICS ("Why did this packet fail?") ---
apiRouter.post('/diagnostics/evaluate', (req: Request, res: Response) => {
  try {
    const { topology, sourceDeviceId, targetDeviceId } = req.body;
    if (!isTopologyInput(topology)) return invalidInput(res, 'A topology with devices and connections arrays is required.');
    if (sourceDeviceId !== undefined && typeof sourceDeviceId !== 'string') return invalidInput(res, 'sourceDeviceId must be a string when provided.');
    if (targetDeviceId !== undefined && typeof targetDeviceId !== 'string') return invalidInput(res, 'targetDeviceId must be a string when provided.');
    const report = runDiagnostics(topology, sourceDeviceId, targetDeviceId);
    res.json({ success: true, data: report });
  } catch (err: any) {
    internalError(res, 'DIAGNOSTIC_ERROR');
  }
});

// --- DESIGN SCORER ---
apiRouter.post('/topologies/evaluate-score', (req: Request, res: Response) => {
  try {
    const { topology } = req.body;
    if (!isTopologyInput(topology)) return invalidInput(res, 'A topology with devices and connections arrays is required.');
    const evaluation = evaluateTopologyDesign(topology);
    res.json({ success: true, data: evaluation });
  } catch (err: any) {
    internalError(res, 'EVALUATION_ERROR');
  }
});

// --- TERMINAL SIMULATOR ---
apiRouter.post('/terminal/execute', (req: Request, res: Response) => {
  try {
    const { command, selectedDeviceId, topology } = req.body;
    if (typeof command !== 'string' || !command.trim() || command.length > 200 || !isTopologyInput(topology)) return invalidInput(res, 'A command of 1-200 characters and a valid topology are required.');
    if (selectedDeviceId !== undefined && typeof selectedDeviceId !== 'string') return invalidInput(res, 'selectedDeviceId must be a string when provided.');
    const output = executeSimulatedCommand(command, selectedDeviceId || '', topology);
    res.json({ success: true, data: output });
  } catch (err: any) {
    internalError(res, 'TERMINAL_ERROR');
  }
});

// --- DATA COLLECTIONS ---
apiRouter.get('/protocols', (req: Request, res: Response) => {
  res.json({ success: true, data: PROTOCOLS_DATA });
});

apiRouter.get('/protocols/:id', (req: Request, res: Response) => {
  const protocol = PROTOCOLS_DATA.find(p => p.id.toLowerCase() === req.params.id.toLowerCase());
  if (!protocol) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Protocol not found.' } });
  }
  res.json({ success: true, data: protocol });
});

apiRouter.get('/labs', (req: Request, res: Response) => {
  res.json({ success: true, data: LABS_DATA });
});

apiRouter.get('/labs/:id', (req: Request, res: Response) => {
  const lab = LABS_DATA.find(l => l.id === req.params.id || l.labNumber === parseInt(req.params.id, 10));
  if (!lab) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Lab not found.' } });
  }
  res.json({ success: true, data: lab });
});

apiRouter.get('/quizzes', (req: Request, res: Response) => {
  const topic = req.query.topic as string;
  const filtered = topic ? QUIZZES_DATA.filter(q => q.topic.toLowerCase() === topic.toLowerCase()) : QUIZZES_DATA;
  res.json({ success: true, data: filtered });
});

apiRouter.get('/challenges', (req: Request, res: Response) => {
  res.json({ success: true, data: CHALLENGES_DATA });
});

apiRouter.get('/topologies/presets', (req: Request, res: Response) => {
  res.json({ success: true, data: PRESET_TOPOLOGIES });
});

apiRouter.get('/achievements', (req: Request, res: Response) => {
  res.json({ success: true, data: ACHIEVEMENTS_DATA });
});

export default apiRouter;
