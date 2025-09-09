import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

void main() {
  runApp(TimetableApp());
}

class TimetableApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'My Timetable',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primarySwatch: Colors.blue,
        primaryColor: Color(0xFF667eea),
        visualDensity: VisualDensity.adaptivePlatformDensity,
        appBarTheme: AppBarTheme(
          backgroundColor: Color(0xFF667eea),
          foregroundColor: Colors.white,
          elevation: 0,
          systemOverlayStyle: SystemUiOverlayStyle.light,
        ),
      ),
      home: TimetableHomePage(),
    );
  }
}

class TimeSlot {
  String time;
  String subject;
  String teacher;
  String room;
  Color color;

  TimeSlot({
    required this.time,
    this.subject = '',
    this.teacher = '',
    this.room = '',
    this.color = Colors.grey,
  });

  Map<String, dynamic> toJson() {
    return {
      'time': time,
      'subject': subject,
      'teacher': teacher,
      'room': room,
      'color': color.value,
    };
  }

  static TimeSlot fromJson(Map<String, dynamic> json) {
    return TimeSlot(
      time: json['time'],
      subject: json['subject'] ?? '',
      teacher: json['teacher'] ?? '',
      room: json['room'] ?? '',
      color: Color(json['color'] ?? Colors.grey.value),
    );
  }
}

class TimetableData {
  Map<String, List<TimeSlot>> weeklySchedule;
  
  TimetableData() : weeklySchedule = {
    'Monday': _createDefaultTimeSlots(),
    'Tuesday': _createDefaultTimeSlots(),
    'Wednesday': _createDefaultTimeSlots(),
    'Thursday': _createDefaultTimeSlots(),
    'Friday': _createDefaultTimeSlots(),
    'Saturday': _createDefaultTimeSlots(),
    'Sunday': _createDefaultTimeSlots(),
  };

  static List<TimeSlot> _createDefaultTimeSlots() {
    return [
      TimeSlot(time: '7:00 - 7:30'),
      TimeSlot(time: '7:30 - 8:00'),
      TimeSlot(time: '8:00 - 9:00'),
      TimeSlot(time: '9:00 - 10:00'),
      TimeSlot(time: '10:00 - 10:30'),
      TimeSlot(time: '10:30 - 11:30'),
      TimeSlot(time: '11:30 - 12:30'),
      TimeSlot(time: '12:30 - 1:00'),
      TimeSlot(time: '1:00 - 2:00'),
      TimeSlot(time: '2:00 - 3:00'),
    ];
  }
}

class TimetableHomePage extends StatefulWidget {
  @override
  _TimetableHomePageState createState() => _TimetableHomePageState();
}

class _TimetableHomePageState extends State<TimetableHomePage> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  TimetableData timetableData = TimetableData();
  
  final List<String> days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  final List<Color> subjectColors = [
    Color(0xFF667eea), Color(0xFF764ba2), Color(0xFF4facfe), Color(0xFF00f2fe),
    Color(0xFFf093fb), Color(0xFFf5576c), Color(0xFFa8edea), Color(0xFFfed6e3),
    Color(0xFF96fbc4), Color(0xFFf9f871), Color(0xFFffecd2), Color(0xFFfcb69f),
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: days.length, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFF667eea), Color(0xFF764ba2)],
          ),
        ),
        child: SafeArea(
          child: Column(
            children: [
              _buildHeader(),
              _buildTabBar(),
              Expanded(
                child: Container(
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.only(
                      topLeft: Radius.circular(30),
                      topRight: Radius.circular(30),
                    ),
                  ),
                  child: TabBarView(
                    controller: _tabController,
                    children: days.map((day) => _buildDayView(day)).toList(),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showAddSubjectDialog(),
        backgroundColor: Color(0xFF667eea),
        icon: Icon(Icons.add),
        label: Text('Add Subject'),
      ),
    );
  }

  Widget _buildHeader() {
    return Padding(
      padding: EdgeInsets.all(20),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'My Timetable',
                  style: TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                  ),
                ),
                Text(
                  'Plan your week efficiently',
                  style: TextStyle(
                    fontSize: 16,
                    color: Colors.white70,
                  ),
                ),
              ],
            ),
          ),
          IconButton(
            onPressed: () => _showSettingsDialog(),
            icon: Icon(Icons.settings, color: Colors.white, size: 28),
          ),
        ],
      ),
    );
  }

  Widget _buildTabBar() {
    return Container(
      margin: EdgeInsets.symmetric(horizontal: 20),
      decoration: BoxDecoration(
        color: Colors.white24,
        borderRadius: BorderRadius.circular(25),
      ),
      child: TabBar(
        controller: _tabController,
        isScrollable: true,
        indicator: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(25),
        ),
        labelColor: Color(0xFF667eea),
        unselectedLabelColor: Colors.white,
        labelStyle: TextStyle(fontWeight: FontWeight.bold),
        tabs: days.map((day) => Tab(
          child: Container(
            padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Text(day.substring(0, 3).toUpperCase()),
          ),
        )).toList(),
      ),
    );
  }

  Widget _buildDayView(String day) {
    return Container(
      padding: EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(height: 20),
          Text(
            day,
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              color: Color(0xFF2c3e50),
            ),
          ),
          SizedBox(height: 20),
          Expanded(
            child: ListView.builder(
              itemCount: timetableData.weeklySchedule[day]!.length,
              itemBuilder: (context, index) {
                final timeSlot = timetableData.weeklySchedule[day]![index];
                return _buildTimeSlotCard(day, index, timeSlot);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTimeSlotCard(String day, int index, TimeSlot timeSlot) {
    return Container(
      margin: EdgeInsets.only(bottom: 12),
      child: Card(
        elevation: 4,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: () => _editTimeSlot(day, index),
          child: Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(16),
              gradient: LinearGradient(
                colors: [timeSlot.color.withOpacity(0.8), timeSlot.color],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
            child: Padding(
              padding: EdgeInsets.all(16),
              child: Row(
                children: [
                  Container(
                    width: 4,
                    height: 50,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                  SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          timeSlot.time,
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.white70,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        SizedBox(height: 4),
                        Text(
                          timeSlot.subject.isEmpty ? 'Tap to add subject' : timeSlot.subject,
                          style: TextStyle(
                            fontSize: 16,
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        if (timeSlot.teacher.isNotEmpty) ...[
                          SizedBox(height: 4),
                          Text(
                            'Teacher: ${timeSlot.teacher}',
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.white70,
                            ),
                          ),
                        ],
                        if (timeSlot.room.isNotEmpty) ...[
                          SizedBox(height: 2),
                          Text(
                            'Room: ${timeSlot.room}',
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.white70,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  Icon(
                    Icons.edit,
                    color: Colors.white,
                    size: 20,
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  void _editTimeSlot(String day, int index) {
    final timeSlot = timetableData.weeklySchedule[day]![index];
    _showEditDialog(day, index, timeSlot);
  }

  void _showEditDialog(String day, int index, TimeSlot timeSlot) {
    final subjectController = TextEditingController(text: timeSlot.subject);
    final teacherController = TextEditingController(text: timeSlot.teacher);
    final roomController = TextEditingController(text: timeSlot.room);
    Color selectedColor = timeSlot.color;

    showDialog(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setState) => AlertDialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          title: Text('Edit ${timeSlot.time}'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: subjectController,
                  decoration: InputDecoration(
                    labelText: 'Subject',
                    prefixIcon: Icon(Icons.book),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
                SizedBox(height: 16),
                TextField(
                  controller: teacherController,
                  decoration: InputDecoration(
                    labelText: 'Teacher (Optional)',
                    prefixIcon: Icon(Icons.person),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
                SizedBox(height: 16),
                TextField(
                  controller: roomController,
                  decoration: InputDecoration(
                    labelText: 'Room (Optional)',
                    prefixIcon: Icon(Icons.room),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
                SizedBox(height: 20),
                Text('Choose Color:', style: TextStyle(fontWeight: FontWeight.bold)),
                SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: subjectColors.map((color) => GestureDetector(
                    onTap: () => setState(() => selectedColor = color),
                    child: Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: color,
                        shape: BoxShape.circle,
                        border: selectedColor == color 
                          ? Border.all(color: Colors.black, width: 3)
                          : null,
                      ),
                    ),
                  )).toList(),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () {
                // Clear the time slot
                setState(() {
                  timetableData.weeklySchedule[day]![index] = TimeSlot(
                    time: timeSlot.time,
                    color: Colors.grey,
                  );
                });
                Navigator.pop(context);
              },
              child: Text('Clear'),
            ),
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: Text('Cancel'),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: Color(0xFF667eea),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              onPressed: () {
                setState(() {
                  timetableData.weeklySchedule[day]![index] = TimeSlot(
                    time: timeSlot.time,
                    subject: subjectController.text,
                    teacher: teacherController.text,
                    room: roomController.text,
                    color: selectedColor,
                  );
                });
                Navigator.pop(context);
              },
              child: Text('Save'),
            ),
          ],
        ),
      ),
    );
  }

  void _showAddSubjectDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text('Quick Add Subject'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Add a subject to all empty slots for current day?'),
            SizedBox(height: 20),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: Color(0xFF667eea),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              onPressed: () {
                Navigator.pop(context);
                _showBulkAddDialog();
              },
              child: Text('Yes, Bulk Add'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Cancel'),
          ),
        ],
      ),
    );
  }

  void _showBulkAddDialog() {
    final subjectController = TextEditingController();
    final teacherController = TextEditingController();
    Color selectedColor = subjectColors[0];

    showDialog(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setState) => AlertDialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          title: Text('Bulk Add Subject'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: subjectController,
                decoration: InputDecoration(
                  labelText: 'Subject Name',
                  prefixIcon: Icon(Icons.book),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                ),
              ),
              SizedBox(height: 16),
              TextField(
                controller: teacherController,
                decoration: InputDecoration(
                  labelText: 'Teacher Name',
                  prefixIcon: Icon(Icons.person),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                ),
              ),
              SizedBox(height: 20),
              Text('Color:', style: TextStyle(fontWeight: FontWeight.bold)),
              SizedBox(height: 12),
              Wrap(
                spacing: 8,
                children: subjectColors.take(6).map((color) => GestureDetector(
                  onTap: () => setState(() => selectedColor = color),
                  child: Container(
                    width: 35,
                    height: 35,
                    decoration: BoxDecoration(
                      color: color,
                      shape: BoxShape.circle,
                      border: selectedColor == color 
                        ? Border.all(color: Colors.black, width: 2)
                        : null,
                    ),
                  ),
                )).toList(),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: Text('Cancel'),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: Color(0xFF667eea),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              onPressed: () {
                if (subjectController.text.isNotEmpty) {
                  String currentDay = days[_tabController.index];
                  setState(() {
                    for (int i = 0; i < timetableData.weeklySchedule[currentDay]!.length; i++) {
                      var slot = timetableData.weeklySchedule[currentDay]![i];
                      if (slot.subject.isEmpty || slot.subject == 'Tap to add subject') {
                        timetableData.weeklySchedule[currentDay]![i] = TimeSlot(
                          time: slot.time,
                          subject: subjectController.text,
                          teacher: teacherController.text,
                          room: '',
                          color: selectedColor,
                        );
                      }
                    }
                  });
                }
                Navigator.pop(context);
              },
              child: Text('Add to Empty Slots'),
            ),
          ],
        ),
      ),
    );
  }

  void _showSettingsDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text('Timetable Settings'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: Icon(Icons.refresh),
              title: Text('Reset All'),
              subtitle: Text('Clear all subjects'),
              onTap: () {
                Navigator.pop(context);
                _showResetConfirmation();
              },
            ),
            ListTile(
              leading: Icon(Icons.share),
              title: Text('Export Timetable'),
              subtitle: Text('Share as image'),
              onTap: () {
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Export feature coming soon!')),
                );
              },
            ),
            ListTile(
              leading: Icon(Icons.color_lens),
              title: Text('Theme Settings'),
              subtitle: Text('Customize appearance'),
              onTap: () {
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Theme customization coming soon!')),
                );
              },
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Close'),
          ),
        ],
      ),
    );
  }

  void _showResetConfirmation() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text('Reset Confirmation'),
        content: Text('Are you sure you want to clear all subjects? This cannot be undone.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Cancel'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            onPressed: () {
              setState(() {
                timetableData = TimetableData();
              });
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text('Timetable reset successfully!'),
                  backgroundColor: Colors.green,
                ),
              );
            },
            child: Text('Reset'),
          ),
        ],
      ),
    );
  }
}