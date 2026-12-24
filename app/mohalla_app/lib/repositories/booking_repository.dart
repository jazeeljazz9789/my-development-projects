import '../models/booking_model.dart';
import '../core/network/api_client.dart';

abstract class BookingRepository {
  Future<BookingModel> createBooking(BookingModel booking);
  Future<List<BookingModel>> getBookingsForCustomer(String customerId);
  Future<List<BookingModel>> getBookingsForProvider(String providerId);
  Future<void> updateBookingStatus(String bookingId, BookingStatus status);
  Future<void> rateBooking(String bookingId, int rating, String? comment);
}

class ApiBookingRepository implements BookingRepository {
  final ApiClient _client;

  ApiBookingRepository(this._client);

  @override
  Future<BookingModel> createBooking(BookingModel booking) async {
    final response = await _client.post('/bookings', body: booking.toJson());
    return BookingModel.fromJson(response);
  }

  @override
  Future<List<BookingModel>> getBookingsForCustomer(String customerId) async {
    final response = await _client.get('/bookings?customerId=$customerId');
    if (response is List) {
      return response.map((json) => BookingModel.fromJson(json)).toList();
    }
    return [];
  }

  @override
  Future<List<BookingModel>> getBookingsForProvider(String providerId) async {
    final response = await _client.get('/bookings?providerId=$providerId');
    if (response is List) {
      return response.map((json) => BookingModel.fromJson(json)).toList();
    }
    return [];
  }

  @override
  Future<void> updateBookingStatus(
      String bookingId, BookingStatus status) async {
    await _client.patch('/bookings/$bookingId/status', body: {
      'status': status.toString().split('.').last,
    });
  }

  @override
  Future<void> rateBooking(
      String bookingId, int rating, String? comment) async {
    await _client.post('/bookings/$bookingId/rate', body: {
      'rating': rating,
      'comment': comment,
    });
  }
}
