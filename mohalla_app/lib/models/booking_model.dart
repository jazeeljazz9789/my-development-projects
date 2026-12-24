enum BookingStatus { pending, confirmed, completed, cancelled, rejected }

class BookingModel {
  final String id;
  final String customerId;
  final String providerId;
  final String serviceId;
  final String serviceName;
  final String date;
  final String time;
  final int price;
  final String notes;
  BookingStatus status;

  // Transport & Emergency extensions
  final String bookingType; // 'SERVICE', 'RIDE', 'AMBULANCE'
  final String? pickupLocation;
  final String? destinationLocation;
  final String? vehicleType;
  final String? driverName;
  final String? vehicleNumber;
  String?
      rideStatus; // 'Searching', 'Assigned', 'Arriving', 'Arrived', 'Started', 'Completed'
  final int? ratingGiven;
  final String? reviewComment;

  BookingModel({
    required this.id,
    required this.customerId,
    required this.providerId,
    required this.serviceId,
    required this.serviceName,
    required this.date,
    required this.time,
    required this.price,
    this.notes = '',
    this.status = BookingStatus.pending,
    this.bookingType = 'SERVICE',
    this.pickupLocation,
    this.destinationLocation,
    this.vehicleType,
    this.driverName,
    this.vehicleNumber,
    this.rideStatus,
    this.ratingGiven,
    this.reviewComment,
  });

  factory BookingModel.fromJson(Map<String, dynamic> json) {
    return BookingModel(
      id: json['id'] ?? '',
      customerId: json['customerId'] ?? '',
      providerId: json['providerId'] ?? '',
      serviceId: json['serviceId'] ?? '',
      serviceName: json['serviceName'] ?? '',
      date: json['date'] ?? '',
      time: json['time'] ?? '',
      price: json['price'] ?? json['amount'] ?? 0,
      notes: json['notes'] ?? '',
      status: BookingStatus.values.firstWhere(
        (e) => e.toString().split('.').last == (json['status'] ?? 'pending'),
        orElse: () => BookingStatus.pending,
      ),
      bookingType: json['bookingType'] ?? 'SERVICE',
      pickupLocation: json['pickupLocation'],
      destinationLocation: json['destinationLocation'],
      vehicleType: json['vehicleType'],
      driverName: json['driverName'],
      vehicleNumber: json['vehicleNumber'],
      rideStatus: json['rideStatus'],
      ratingGiven:
          json['ratingObj'] != null ? json['ratingObj']['rating'] : null,
      reviewComment:
          json['ratingObj'] != null ? json['ratingObj']['comment'] : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'customerId': customerId,
      'providerId': providerId,
      'serviceId': serviceId,
      'serviceName': serviceName,
      'date': date,
      'time': time,
      'price': price,
      'notes': notes,
      'status': status.toString().split('.').last,
      'bookingType': bookingType,
      'pickupLocation': pickupLocation,
      'destinationLocation': destinationLocation,
      'vehicleType': vehicleType,
      'driverName': driverName,
      'vehicleNumber': vehicleNumber,
      'rideStatus': rideStatus,
    };
  }
}
