# The approved "Kode Rahasia" script (Episode 3)
E=[("01","endang","Mas, kode SMS-nya sudah masuk."),("02","sabar","Rahasia, ya, Bu. Jangan disebutkan ke siapa pun. Termasuk ke saya."),("03","endang","Tenang, Mas. Saya orangnya hati-hati. Empat, delapan, dua, sembilan."),
("04","sabar","Itu kodenya, Bu."),("05","endang","Iya. Rahasia, kan?"),("06","sabar","Tadinya, Bu. Saya batalkan dulu, ya."),("07","endang","Kemarin juga ada yang telepon, minta kode."),("08","sabar","Ibu kasih?"),
("09","endang","Ya nggak, lah, Mas. Kode kan rahasia."),("10","sabar","Hebat, Bu. Pertahankan."),("11","endang","Padahal orangnya ramah, lho. Lebih ramah dari Mas."),("12","sabar","Nanti saya belajar dari beliau, Bu."),
("13","rizky","Selamat malam, Kakak! Dari kantor pusat. Boleh dibacakan kodenya?"),("14","sabar","Empat, delapan, dua, sembilan."),("15","rizky","Makasih, Kakak! Ramah sekali!")]
# what the approved voice files say (o/ref_*.wav)
REF={'sabar':('o/ref_sabar1.wav',"Selamat malam, dengan Sabar. Ada yang bisa dibantu? Baik, Pak. Matinya dari kapan, ya?"),
'endang':('o/ref_endang.wav',"Tenang, Mas. Saya orangnya hati-hati. Empat, delapan, dua, sembilan. Ya nggak, lah, Mas. Kode kan rahasia."),
'rizky':('o/ref_rizky.wav',"Selamat malam, Kakak! Dari kantor pusat. Boleh dibacakan kodenya? Makasih, Kakak! Ramah sekali!")}
# acting notes for Mas Sabar: p = over-polite, q = dry; for Bu Endang: m = warm
NOTE={'p':"fast pace, passive-aggressive call center agent, exaggerated fake politeness, sarcastic",'q':"talking quickly, dry and sarcastic, unimpressed, sighing",'m':"cheerful warm middle-aged mother on the phone, relaxed, natural pace"}
