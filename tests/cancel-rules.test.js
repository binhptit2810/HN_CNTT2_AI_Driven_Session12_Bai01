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
