class CategoryModel {
  final String id;
  final String name;
  final String emoji;
  final String? description;
  final bool? active;

  CategoryModel({
    required this.id,
    required this.name,
    required this.emoji,
    this.description,
    this.active,
  });

  factory CategoryModel.fromJson(Map<String, dynamic> json) {
    return CategoryModel(
      id: json['id'],
      name: json['name'],
      emoji: json['emoji'] ?? '✨',
      description: json['description'],
      active: json['active'] ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'emoji': emoji,
      'description': description,
      'active': active,
    };
  }
}
