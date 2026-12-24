class ProviderTypeModel {
  final String id;
  final String name;
  final String categoryId;
  final String? icon;

  ProviderTypeModel({
    required this.id,
    required this.name,
    required this.categoryId,
    this.icon,
  });
}
