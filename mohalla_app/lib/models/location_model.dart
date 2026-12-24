class LocationModel {
  final double latitude;
  final double longitude;
  final String? locality;
  final String? city;
  final String? formattedAddress;

  const LocationModel({
    required this.latitude,
    required this.longitude,
    this.locality,
    this.city,
    this.formattedAddress,
  });

  LocationModel copyWith({
    double? latitude,
    double? longitude,
    String? locality,
    String? city,
    String? formattedAddress,
  }) {
    return LocationModel(
      latitude: latitude ?? this.latitude,
      longitude: longitude ?? this.longitude,
      locality: locality ?? this.locality,
      city: city ?? this.city,
      formattedAddress: formattedAddress ?? this.formattedAddress,
    );
  }
}
