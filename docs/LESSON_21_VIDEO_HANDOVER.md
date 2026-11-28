# BCS101 Module 6 | Lesson 21 | Presenter handover

Version 0.2.0 recording candidate, 28 November 2026. Full public release is not confirmed. Video serial number and playlist position remain to be verified. Lesson 21 title: নেটওয়ার্কের মৌলিক ধারণা (Networking Basics).

## Suggested insertion (after the Module 6 introduction)
আজ থেকে আমরা কম্পিউটার আর নেটওয়ার্কের ভেতরের কাজগুলো বুঝতে শুরু করব। শুধু ভিডিও দেখে নয়, নিজের হাতে চেষ্টা করে শিখব। এ জন্য এনামুল হক একাডেমির উদ্যোগে তৈরি করছি বাংলা সাইবার নিরাপত্তা ল্যাব। এখানে কোনো টাকা দিতে হবে না। আজ নেটওয়ার্ক ল্যাবে অনুশীলন করব। পরের তিনটি লেসনে রাউটার, কম্পিউটারের ব্যবহারকারী ও অনুমতি এবং লিনাক্স নিয়ে কাজ করব। সেগুলো তৈরি হলে এই ল্যাবেই পাওয়া যাবে।

## Recording sequence
1. Homepage: show Protection and Career Paths, four module cards and free learning resources. Other labs must be labelled in development.
2. Open Network Lab, select guided exercise 1; incorrect IP .130 /25, show failed direct local communication; change IP to 192.168.1.10, retain /25, show success and subnet range. Explain that in this simplified model local communication is direct.
3. Exercise 2: click DHCP button, show .100 /24, gateway .1 and DNS .53. Run test. Explain simulated DORA, not actual DHCP traffic.
4. Exercise 3: gateway .254 fails external communication; change to .1 and test.
5. Exercise 4: DNS .99 fails website name; change to .53 and show DNS resolution then router and HTTPS. Exercise 5: UDP 443 fails in this model, change to TCP 443. Explain ICMP is not a TCP/UDP port and this model excludes QUIC.
6. Briefly show challenges, free practice, locally stored progress and text evidence export. Do not claim full Project Studio exists.
7. Real lab: Windows ipconfig /all; Kali ip addr, ip route, ss -tuln; nslookup example.com and ping an authorised lab host. Do not expose personal network information on screen. Project milestone: document sample topology and troubleshooting evidence.

Suggested timing from existing outline: Module introduction 2 min, lab overview 3 min, fundamentals 10 min, simulator 8 min, Windows/Kali 10 min, assignment 2 min. Total about 35 min. Adjust as needed.

## Links
Development route: #network-workspace (on the application URL once published). Public GitHub Pages URL is not confirmed active. Course GitBook root: https://haquenam.gitbook.io/learningwithenam/banglacybersecurity101. Add exact Lesson 21 reading/video links only when published. Keep lesson number separate from video serial and playlist position.
