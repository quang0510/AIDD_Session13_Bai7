import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {filterBookingsByStatus} from '../src/bookingFilter.js';

describe('filterBookingsByStatus', () => {
  const sample = [
    {id: 1, title: 'Họp nhóm tuần', status: 'booked'},
    {id: 2, title: 'Demo cho khách', status: 'booked'},
    {id: 3, title: 'Lịch đã hủy', status: 'cancelled'},
  ];

  it('returns all bookings when filter is all', () => {
    assert.equal(filterBookingsByStatus(sample, 'all').length, 3);
  });

  it('filters booked and cancelled bookings accurately', () => {
    assert.deepEqual(
      filterBookingsByStatus(sample, 'booked').map((b) => b.id),
      [1, 2],
    );
    assert.deepEqual(
      filterBookingsByStatus(sample, 'cancelled').map((b) => b.id),
      [3],
    );
  });

  it('reflects status change immediately after cancelling a booking', () => {
    const afterCancel = sample.map((b) => (b.id === 1 ? {...b, status: 'cancelled'} : b));
    assert.deepEqual(
      filterBookingsByStatus(afterCancel, 'booked').map((b) => b.id),
      [2],
    );
    assert.deepEqual(
      filterBookingsByStatus(afterCancel, 'cancelled').map((b) => b.id),
      [1, 3],
    );
  });

  it('returns empty array when no bookings match the selected status', () => {
    const onlyBooked = sample.filter((b) => b.status === 'booked');
    assert.deepEqual(filterBookingsByStatus(onlyBooked, 'cancelled'), []);
  });
});
