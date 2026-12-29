import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => {
  app = await startTestServer({APP_NOW: '2026-12-14T08:30:00'});
});
after(async () => {
  await app.stop();
});

test('từ chối hủy lịch đã ở trạng thái đã hủy (single)', async () => {
  assert.equal((await app.book({date: '2099-07-01', title: 'Họp hủy lần 1'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Họp hủy lần 1');

  const firstCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(secondCancel.status, 409);
  assert.match(secondCancel.body.error, /đã được hủy/i);
});

test('từ chối hủy chuỗi lặp khi buổi được chọn đã ở trạng thái đã hủy (following)', async () => {
  assert.equal((await app.book({date: '2099-07-08', title: 'Chuỗi hủy trước', repeatWeekly: true, weeks: 2})).status, 201);
  const seriesItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi hủy trước');
  assert.equal(seriesItems.length, 2);

  const firstCancel = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(secondCancel.status, 409);
  assert.match(secondCancel.body.error, /đã được hủy/i);

  const remaining = (await app.listBookings()).find((item) => item.id === seriesItems[1].id);
  assert.equal(remaining.status, 'booked');
});

test('từ chối hủy lịch đã bắt đầu (quá giờ bắt đầu)', async () => {
  assert.equal((await app.book({date: '2026-12-14', startTime: '08:00', endTime: '08:45', title: 'Đã qua giờ'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Đã qua giờ');

  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 409);
  assert.match(response.body.error, /đã bắt đầu/i);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'booked');
});

test('từ chối hủy lịch đúng tại thời điểm bắt đầu', async () => {
  assert.equal((await app.book({roomId: 2, date: '2026-12-14', startTime: '08:30', endTime: '09:00', title: 'Đúng giờ bắt đầu'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Đúng giờ bắt đầu');

  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 409);
  assert.match(response.body.error, /đã bắt đầu/i);
});

test('cho phép hủy lịch chưa bắt đầu', async () => {
  assert.equal((await app.book({roomId: 2, date: '2026-12-14', startTime: '09:00', endTime: '10:00', title: 'Chưa bắt đầu'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Chưa bắt đầu');

  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 200);
  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');
});

test('từ chối hủy các buổi còn lại nếu buổi đang chọn đã bắt đầu', async () => {
  assert.equal((await app.book({roomId: 3, date: '2026-12-14', startTime: '08:00', endTime: '09:00', title: 'Chuỗi đã bắt đầu', repeatWeekly: true, weeks: 2})).status, 201);
  const items = (await app.listBookings()).filter((item) => item.title === 'Chuỗi đã bắt đầu');
  assert.equal(items.length, 2);

  const response = await app.api(`/api/bookings/${items[0].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(response.status, 409);
  assert.match(response.body.error, /đã bắt đầu/i);

  const refreshed = (await app.listBookings()).filter((item) => item.title === 'Chuỗi đã bắt đầu');
  assert.ok(refreshed.every((item) => item.status === 'booked'));
});
