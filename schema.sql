create table if not exists records(id serial primary key, kind text not null, data jsonb not null, created_at timestamptz not null default now());
create index if not exists records_kind on records(kind,id desc);
create unique index if not exists cert_unique on records((data->>'cert_id')) where kind='certificates';
insert into records(kind,data) values
('notices','{"title":"Admissions guidance open","message":"Free counselling for the 2027 session.","tag":"ADMISSION","active":"Yes"}'),
('notices','{"title":"Hostel enquiries","message":"Ask us for a real room video before you decide.","tag":"HOSTEL","active":"Yes"}'),
('hostels','{"name":"SAMPLE Boys PG","gender":"Boys","area":"Knowledge Park II","room":"AC","sharing":"Double, Triple","rent":"7000-9000","amenities":"CCTV, Warden, Wi-Fi, Mess","active":"Yes"}'),
('hostels','{"name":"SAMPLE Girls Hostel","gender":"Girls","area":"Knowledge Park III","room":"Non-AC","sharing":"Single, Double","rent":"6500-10000","amenities":"CCTV, Warden, Biometric, Mess","active":"Yes"}'),
('certificates','{"cert_id":"YUV-2026-DEMO","name":"Demo Student","college":"Demo College","role":"Web Development","start":"2026-06-01","end":"2026-07-15","summary":"Sample record","issued":"2026-07-16","status":"Verified"}');
