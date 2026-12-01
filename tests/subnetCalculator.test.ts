import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateSubnet, ipToNumber, maskToCidr } from '../src/utils/subnetCalculator';

test('calculates a /26 network and usable host range', () => {
  const result = calculateSubnet('192.168.10.65', 26);
  assert.equal(result.networkAddress, '192.168.10.64');
  assert.equal(result.broadcastAddress, '192.168.10.127');
  assert.equal(result.firstUsableIp, '192.168.10.65');
  assert.equal(result.lastUsableIp, '192.168.10.126');
  assert.equal(result.usableHosts, 62);
});

test('accepts a dotted-decimal subnet mask', () => {
  const result = calculateSubnet('10.20.30.40', '255.255.255.0');
  assert.equal(result.cidr, 24);
  assert.equal(result.networkAddress, '10.20.30.0');
  assert.equal(result.broadcastAddress, '10.20.30.255');
});

test('rejects invalid IPv4 octets and non-contiguous masks', () => {
  assert.throws(() => ipToNumber('192.168.1.256'), /Invalid IPv4/);
  assert.throws(() => maskToCidr('255.0.255.0'), /non-contiguous/);
});

test('rejects an out-of-range CIDR prefix', () => {
  assert.throws(() => calculateSubnet('192.168.1.1', 33), /CIDR/);
});
