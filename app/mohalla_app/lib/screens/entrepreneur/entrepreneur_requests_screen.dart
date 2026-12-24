import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/booking_model.dart';
import '../../repositories/booking_repository.dart';
import '../../core/network/api_client.dart';
import '../../services/secure_storage_service.dart';
import '../../repositories/provider_repository.dart';

class EntrepreneurRequestsScreen extends StatefulWidget {
  const EntrepreneurRequestsScreen({super.key});

  @override
  State<EntrepreneurRequestsScreen> createState() =>
      _EntrepreneurRequestsScreenState();
}

class _EntrepreneurRequestsScreenState extends State<EntrepreneurRequestsScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final BookingRepository _bookingRepository = ApiBookingRepository(apiClient);
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  bool _isLoading = true;
  List<BookingModel> _bookings = [];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      final storage = SecureStorageService();
      final user = await storage.getUser();
      final userId = user['id'];

      if (userId == null) {
        throw Exception('Not logged in');
      }

      final providers = await _providerRepository.getProviders(userId: userId);

      if (providers.isNotEmpty) {
        final b =
            await _bookingRepository.getBookingsForProvider(providers.first.id);
        if (mounted) {
          setState(() {
            _bookings = b;
            _isLoading = false;
          });
        }
      } else {
        if (mounted) {
          setState(() {
            _bookings = [];
            _isLoading = false;
          });
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Failed to load data: $e')));
      }
    }
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _updateBooking(String id, BookingStatus status) async {
    try {
      await _bookingRepository.updateBookingStatus(id, status);
      _loadData();
      if (mounted) {
        String msg = '';
        if (status == BookingStatus.confirmed) msg = 'Booking accepted!';
        if (status == BookingStatus.rejected) msg = 'Booking rejected.';
        if (status == BookingStatus.completed)
          msg = 'Booking marked as completed!';
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text(msg)));
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Failed to update: $e')));
      }
    }
  }

  void _confirmReject(String id) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: Text('Reject this booking?', style: AppTextStyles.headingSmall),
        content: Text('Are you sure you want to decline this request?',
            style: AppTextStyles.bodyMedium),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text('Cancel',
                style: AppTextStyles.button
                    .copyWith(color: AppColors.textSecondary)),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context, true),
            style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.error,
                foregroundColor: AppColors.surface),
            child: const Text('Reject'),
          ),
        ],
      ),
    );
    if (confirm == true) {
      _updateBooking(id, BookingStatus.rejected);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        leading: Navigator.canPop(context)
            ? IconButton(
                icon: Icon(Icons.arrow_back_rounded,
                    color: AppColors.primaryText),
                onPressed: () => Navigator.pop(context),
              )
            : null,
        title: Text('Booking Requests', style: AppTextStyles.headingMedium),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded, color: AppColors.deepTeal),
            onPressed: _loadData,
          ),
        ],
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppColors.deepTeal,
          unselectedLabelColor: AppColors.textSecondary,
          indicatorColor: AppColors.deepTeal,
          labelStyle: AppTextStyles.button,
          isScrollable: true,
          tabs: const [
            Tab(text: 'Pending'),
            Tab(text: 'Confirmed'),
            Tab(text: 'Completed'),
            Tab(text: 'Rejected/Cancelled'),
          ],
        ),
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.deepTeal))
          : TabBarView(
              controller: _tabController,
              children: [
                _buildList([BookingStatus.pending]),
                _buildList([BookingStatus.confirmed]),
                _buildList([BookingStatus.completed]),
                _buildList([BookingStatus.rejected, BookingStatus.cancelled]),
              ],
            ),
    );
  }

  Widget _buildList(List<BookingStatus> statuses) {
    final filtered =
        _bookings.where((b) => statuses.contains(b.status)).toList();

    return RefreshIndicator(
      color: AppColors.deepTeal,
      onRefresh: _loadData,
      child: filtered.isEmpty
          ? LayoutBuilder(
              builder: (context, constraints) => SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                child: ConstrainedBox(
                  constraints: BoxConstraints(minHeight: constraints.maxHeight),
                  child: Center(
                    child: Padding(
                      padding: const EdgeInsets.all(24.0),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.assignment_outlined,
                              size: 64, color: AppColors.border),
                          const SizedBox(height: 16),
                          Text('No booking requests',
                              style: AppTextStyles.headingMedium),
                          const SizedBox(height: 8),
                          Text(
                            'You have no bookings in this category.',
                            style: AppTextStyles.bodyMedium
                                .copyWith(color: AppColors.textSecondary),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            )
          : ListView.builder(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(24),
              itemCount: filtered.length,
              itemBuilder: (context, index) {
                final b = filtered[index];
        return Container(
          margin: const EdgeInsets.only(bottom: 16),
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: AppColors.border),
            boxShadow: const [
              BoxShadow(
                  color: Color(0x04000000),
                  blurRadius: 8,
                  offset: Offset(0, 4)),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Customer: ${b.customerId}',
                      style: AppTextStyles
                          .headingSmall), // Ideally fetch actual name
                  Text('₹${b.price.toInt()}',
                      style: AppTextStyles.headingSmall
                          .copyWith(color: AppColors.deepTeal)),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Icon(Icons.build_circle_outlined,
                      size: 16, color: AppColors.textSecondary),
                  const SizedBox(width: 8),
                  Text(b.serviceName, style: AppTextStyles.bodyMedium),
                ],
              ),
              const SizedBox(height: 6),
              Row(
                children: [
                  Icon(Icons.schedule_rounded,
                      size: 16, color: AppColors.textSecondary),
                  const SizedBox(width: 8),
                  Text('${b.date} at ${b.time}',
                      style: AppTextStyles.bodyMedium),
                ],
              ),
              if (b.notes.isNotEmpty) ...[
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                      color: AppColors.softSurface,
                      borderRadius: BorderRadius.circular(12)),
                  child: Text('"${b.notes}"',
                      style: AppTextStyles.bodyMedium
                          .copyWith(fontStyle: FontStyle.italic)),
                ),
              ],
              const SizedBox(height: 20),
              if (b.status == BookingStatus.pending)
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () => _confirmReject(b.id),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: AppColors.error,
                          side: const BorderSide(color: AppColors.error),
                          shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12)),
                          padding: const EdgeInsets.symmetric(vertical: 16),
                        ),
                        child: const Text('Reject'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: ElevatedButton(
                        onPressed: () =>
                            _updateBooking(b.id, BookingStatus.confirmed),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.deepTeal,
                          foregroundColor: AppColors.surface,
                          shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12)),
                          padding: const EdgeInsets.symmetric(vertical: 16),
                        ),
                        child: const Text('Accept',
                            style: TextStyle(fontWeight: FontWeight.bold)),
                      ),
                    ),
                  ],
                ),
              if (b.status == BookingStatus.confirmed)
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () =>
                        _updateBooking(b.id, BookingStatus.completed),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.successBackground,
                      foregroundColor: AppColors.success,
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12)),
                      padding: const EdgeInsets.symmetric(vertical: 16),
                    ),
                    child: const Text('Mark as Completed',
                        style: TextStyle(fontWeight: FontWeight.bold)),
                  ),
                ),
              if (b.status == BookingStatus.completed ||
                  b.status == BookingStatus.cancelled ||
                  b.status == BookingStatus.rejected)
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  decoration: BoxDecoration(
                    color: b.status == BookingStatus.completed
                        ? AppColors.successBackground
                        : AppColors.softSurface,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  alignment: Alignment.center,
                  child: Text(
                    b.status.name.toUpperCase(),
                    style: AppTextStyles.caption.copyWith(
                      color: b.status == BookingStatus.completed
                          ? AppColors.success
                          : AppColors.textSecondary,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
            ],
          ),
        );
      },
    ),
  );
}
}
