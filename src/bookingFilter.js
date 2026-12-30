export function filterBookingsByStatus(bookings, statusFilter) {
  if (statusFilter === 'all') return bookings;
  return bookings.filter((booking) => booking.status === statusFilter);
}
