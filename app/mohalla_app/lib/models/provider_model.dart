import 'service_model.dart';
import 'category_model.dart';

class ProviderModel {
  final String id;
  final String ownerName;
  final String businessName;
  final String providerTypeId;
  final String categoryId;
  final CategoryModel? category;
  final double rating;
  final int reviewCount;
  final double distance;
  final double? latitude;
  final double? longitude;
  final double? serviceRadiusKm;
  final String? transportType;
  final int startingPrice;
  final bool isVerified;
  final bool active;
  final String description;
  final String? image;
  final String? phone;
  final String? whatsapp;
  final bool whatsappEnabled;
  final bool isSaved;
  final String? location;
  final List<String>? serviceAreas;
  final List<String>? availability;
  final List<ServiceModel> services;

  // Convenience getter to map to legacy 'name' usage if needed
  String get name => businessName;

  ProviderModel({
    required this.id,
    required this.ownerName,
    required this.businessName,
    required this.providerTypeId,
    required this.categoryId,
    this.category,
    required this.rating,
    required this.reviewCount,
    required this.distance,
    this.latitude,
    this.longitude,
    this.serviceRadiusKm,
    this.transportType,
    required this.startingPrice,
    required this.isVerified,
    this.active = true,
    required this.description,
    this.image,
    this.phone,
    this.whatsapp,
    this.whatsappEnabled = false,
    this.isSaved = false,
    this.location,
    this.serviceAreas,
    this.availability,
    required this.services,
  });

  ProviderModel copyWith({
    String? id,
    String? ownerName,
    String? businessName,
    String? providerTypeId,
    String? categoryId,
    CategoryModel? category,
    double? rating,
    int? reviewCount,
    double? distance,
    double? latitude,
    double? longitude,
    double? serviceRadiusKm,
    String? transportType,
    int? startingPrice,
    bool? isVerified,
    bool? active,
    String? description,
    String? image,
    String? phone,
    String? whatsapp,
    bool? whatsappEnabled,
    bool? isSaved,
    String? location,
    List<String>? serviceAreas,
    List<String>? availability,
    List<ServiceModel>? services,
  }) {
    return ProviderModel(
      id: id ?? this.id,
      ownerName: ownerName ?? this.ownerName,
      businessName: businessName ?? this.businessName,
      providerTypeId: providerTypeId ?? this.providerTypeId,
      categoryId: categoryId ?? this.categoryId,
      category: category ?? this.category,
      rating: rating ?? this.rating,
      reviewCount: reviewCount ?? this.reviewCount,
      distance: distance ?? this.distance,
      latitude: latitude ?? this.latitude,
      longitude: longitude ?? this.longitude,
      serviceRadiusKm: serviceRadiusKm ?? this.serviceRadiusKm,
      transportType: transportType ?? this.transportType,
      startingPrice: startingPrice ?? this.startingPrice,
      isVerified: isVerified ?? this.isVerified,
      active: active ?? this.active,
      description: description ?? this.description,
      image: image ?? this.image,
      phone: phone ?? this.phone,
      whatsapp: whatsapp ?? this.whatsapp,
      whatsappEnabled: whatsappEnabled ?? this.whatsappEnabled,
      isSaved: isSaved ?? this.isSaved,
      location: location ?? this.location,
      serviceAreas: serviceAreas ?? this.serviceAreas,
      availability: availability ?? this.availability,
      services: services ?? this.services,
    );
  }

  factory ProviderModel.fromJson(Map<String, dynamic> json) {
    return ProviderModel(
      id: json['id'],
      ownerName: json['ownerName'] ?? '',
      businessName: json['businessName'] ?? '',
      providerTypeId: json['providerTypeId'] ?? '',
      categoryId: json['categoryId'] ?? '',
      category: json['category'] != null
          ? CategoryModel.fromJson(json['category'])
          : null,
      rating: (json['rating'] ?? 0.0).toDouble(),
      reviewCount: json['reviewCount'] ?? 0,
      distance: (json['distance'] ?? 0.0).toDouble(),
      latitude: (json['latitude'] as num?)?.toDouble(),
      longitude: (json['longitude'] as num?)?.toDouble(),
      serviceRadiusKm: (json['serviceRadiusKm'] as num?)?.toDouble(),
      transportType: json['transportType'],
      startingPrice: json['startingPrice'] ?? 0,
      isVerified: json['isVerified'] ?? false,
      active: json['active'] ?? true,
      description: json['description'] ?? '',
      image: json['image'],
      phone: json['phone'],
      whatsapp: json['whatsapp'],
      whatsappEnabled: json['whatsappEnabled'] ?? false,
      isSaved: json['isSaved'] ?? false,
      location: json['formattedAddress'] ?? json['location'],
      serviceAreas: json['serviceAreas'] != null
          ? List<String>.from(json['serviceAreas'])
          : null,
      availability: json['availability'] != null
          ? List<String>.from(json['availability'])
          : null,
      services: json['services'] != null
          ? (json['services'] as List)
              .map((s) => ServiceModel.fromJson(s))
              .toList()
          : [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'ownerName': ownerName,
      'businessName': businessName,
      'providerTypeId': providerTypeId,
      'categoryId': categoryId,
      if (category != null) 'category': category!.toJson(),
      'rating': rating,
      'reviewCount': reviewCount,
      'distance': distance,
      'latitude': latitude,
      'longitude': longitude,
      'serviceRadiusKm': serviceRadiusKm,
      'transportType': transportType,
      'startingPrice': startingPrice,
      'isVerified': isVerified,
      'active': active,
      'description': description,
      'image': image,
      'phone': phone,
      'whatsapp': whatsapp,
      'whatsappEnabled': whatsappEnabled,
      'isSaved': isSaved,
      'location': location,
      'formattedAddress': location,
      'serviceAreas': serviceAreas,
      'availability': availability,
      'services': services.map((s) => s.toJson()).toList(),
    };
  }
}
