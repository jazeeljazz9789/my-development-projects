import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';

class FaqScreen extends StatelessWidget {
  const FaqScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final List<Map<String, String>> faqs = [
      {
        'question': 'How does Mohalla use my location?',
        'answer':
            'Mohalla uses your location to find and display nearby service providers in your area.',
      },
      {
        'question': 'How do I find nearby providers?',
        'answer':
            'You can find nearby providers on the Home screen or by navigating to the Nearby Providers section, which uses your current location to show professionals around you.',
      },
      {
        'question': 'How do I book a service?',
        'answer':
            'Select a provider, choose the service you need, pick a convenient time, and confirm your booking. You can view your bookings in the My Bookings section.',
      },
      {
        'question': 'How do I save a provider?',
        'answer':
            'Tap the save icon on a provider\'s profile to save them. You can view all your saved providers in the Saved Providers section from your Profile.',
      },
      {
        'question': 'How do I contact support or report a problem?',
        'answer':
            'Go to your Profile, tap on Help & Support, and choose either \'Contact Support\' or \'Report a Problem\' to send a message directly to our team.',
      },
      {
        'question': 'How do I change my language?',
        'answer':
            'Go to your Profile, tap on Settings, then Language to select your preferred language.',
      },
      {
        'question': 'How do I manage notification permissions?',
        'answer':
            'Go to your Profile, tap on Settings, then Push Notifications to manage your notification preferences.',
      },
      {
        'question': 'How do I log out?',
        'answer': 'Go to your Profile, scroll to the bottom, and tap Log Out.',
      },
    ];

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              size: 20, color: AppColors.textPrimary),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text('Frequently Asked Questions',
            style: AppTextStyles.headingSmall),
        centerTitle: true,
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(24.0),
        itemCount: faqs.length,
        itemBuilder: (context, index) {
          final faq = faqs[index];
          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.border),
            ),
            child: Theme(
              data: Theme.of(context).copyWith(
                dividerColor: Colors.transparent, // Removes internal divider
              ),
              child: ExpansionTile(
                iconColor: AppColors.deepTeal,
                collapsedIconColor: AppColors.textHint,
                title: Text(
                  faq['question']!,
                  style: AppTextStyles.bodyLarge,
                ),
                children: [
                  Padding(
                    padding: const EdgeInsets.only(
                        left: 16.0, right: 16.0, bottom: 16.0),
                    child: Align(
                      alignment: Alignment.centerLeft,
                      child: Text(
                        faq['answer']!,
                        style: AppTextStyles.bodyMedium
                            .copyWith(color: AppColors.textSecondary),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
