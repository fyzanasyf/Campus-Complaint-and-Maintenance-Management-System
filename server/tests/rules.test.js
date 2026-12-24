// Unit tests: business rules only. MySQL is not needed for this file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkStatusChange, complaintNumber, readDate, validateComplaint, validateRegistration } from '../src/rules.js';

const goodAccount = {
  fullName: 'Test Student', loginId: 'fa23-bse-111', email: 'Test@Example.com',
  department: 'Computer Science', password: 'secret123',
};
const goodComplaint = {
  categoryId: 1, title: 'Broken fan', location: 'Room 5',
  description: 'The fan in the second row does not turn.', priority: 'High',
};

test('UT-01 correct registration data is accepted and cleaned', () => {
  const { data, errors } = validateRegistration(goodAccount);
  assert.deepEqual(errors, {});
  assert.equal(data.loginId, 'FA23-BSE-111');
  assert.equal(data.email, 'test@example.com');
});

test('UT-02 (negative) wrong registration number, email and password are refused', () => {
  const { errors } = validateRegistration({ ...goodAccount, loginId: '12345', email: 'abc', password: 'short' });
  assert.deepEqual(Object.keys(errors).sort(), ['email', 'loginId', 'password']);
});

test('UT-03 correct complaint data is accepted', () => {
  assert.deepEqual(validateComplaint(goodComplaint).errors, {});
});

test('UT-04 (negative) an empty complaint reports every field', () => {
  assert.deepEqual(Object.keys(validateComplaint({}).errors).sort(),
    ['categoryId', 'description', 'location', 'priority', 'title']);
});

test('UT-05 status can only move along the allowed path', () => {
  assert.equal(checkStatusChange('Pending', 'In Progress', ''), null);
  assert.equal(checkStatusChange('In Progress', 'Resolved', ''), null);
  assert.match(checkStatusChange('Pending', 'Resolved', ''), /cannot be changed/);
  assert.match(checkStatusChange('Pending', 'Finished', ''), /cannot be changed/);
});

test('UT-06 (negative) rejecting or reopening without a remark is refused', () => {
  assert.match(checkStatusChange('Pending', 'Rejected', ''), /remark/);
  assert.match(checkStatusChange('Resolved', 'In Progress', ''), /remark/);
  assert.equal(checkStatusChange('Pending', 'Rejected', 'Duplicate of SWL-0002'), null);
});

test('UT-07 complaint numbers and dates are formatted and checked', () => {
  assert.equal(complaintNumber(7), 'SWL-0007');
  assert.deepEqual(readDate('2026-12-21'), { date: '2026-12-21' });
  assert.ok(readDate('2026-02-30').error);
});
