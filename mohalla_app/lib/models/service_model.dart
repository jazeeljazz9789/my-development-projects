class ServiceModel {
  final String id;
  final String name;
  final int price;
  final String duration;
  final String description;
  final bool isActive;

  ServiceModel({
    required this.id,
    required this.name,
    required this.price,
    required this.duration,
    required this.description,
    this.isActive = true,
  });

  ServiceModel copyWith({
    String? id,
    String? name,
    int? price,
    String? duration,
    String? description,
    bool? isActive,
  }) {
    return ServiceModel(
      id: id ?? this.id,
      name: name ?? this.name,
      price: price ?? this.price,
      duration: duration ?? this.duration,
      description: description ?? this.description,
      isActive: isActive ?? this.isActive,
    );
  }

  factory ServiceModel.fromJson(Map<String, dynamic> json) {
    return ServiceModel(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      price: (json['price'] as num?)?.toInt() ?? 0,
      duration: json['duration'] ?? '',
      description: json['description'] ?? '',
      isActive: json['active'] ?? json['isActive'] ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'price': price,
      'duration': duration,
      'description': description,
      'active': isActive,
    };
  }
}
