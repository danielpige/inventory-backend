'use strict';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { NodeSDK } = require('@opentelemetry/sdk-node');
const {
  getNodeAutoInstrumentations,
  // eslint-disable-next-line @typescript-eslint/no-require-imports
} = require('@opentelemetry/auto-instrumentations-node');
const {
  OTLPTraceExporter,
  // eslint-disable-next-line @typescript-eslint/no-require-imports
} = require('@opentelemetry/exporter-trace-otlp-http');
const {
  OTLPMetricExporter,
  // eslint-disable-next-line @typescript-eslint/no-require-imports
} = require('@opentelemetry/exporter-metrics-otlp-http');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PeriodicExportingMetricReader } = require('@opentelemetry/sdk-metrics');

const traceExporter = new OTLPTraceExporter({
  url: 'http://otel-collector:4318/v1/traces',
});

const metricExporter = new OTLPMetricExporter({
  url: 'http://otel-collector:4318/v1/metrics',
});

const sdk = new NodeSDK({
  traceExporter,
  metricReader: new PeriodicExportingMetricReader({
    exporter: metricExporter,
    exportIntervalMillis: 60000,
  }),
  instrumentations: [getNodeAutoInstrumentations()],
});

try {
  sdk.start();
  console.log('✅ OpenTelemetry initialized');
} catch (err) {
  console.error('❌ Error initializing OpenTelemetry', err);
}
