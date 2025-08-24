
<div dir="rtl">

# گزارش آزمایش — CRUD + Load Balancing با Docker و Compose


این گزارش اجرای یک **RESTful API** ساده با عملیات **CRUD**، استقرار آن در معماری **Microservice** با **Docker** و **Docker Compose**،  
و پیاده‌سازی **Load Balancing** با **Nginx** را توضیح می‌دهد. همچنین نتایج تست با Postman / `curl` و اسکرین‌شات‌ها مستندسازی می‌شوند.

---

## ۱) طرح کلی سیستم

```
کلاینت (Postman)  <------>  اینترفیس (Nginx)
                              |
                     +--------+---------+
                     |   Backend(s)    |
                     |  Node.js/Express|
                     +--------+---------+
                              |
                        +-----v------ +
                        |  MongoDB   |
                        +------------+
```

---

## ۲) پیش‌نیازها

- نصب بودن Docker (نسخه ۲۰ یا بالاتر) و Docker Compose نسخه ۲  
- ابزارهای `curl`, `git` و در صورت امکان `jq` برای زیباسازی JSON  
- پورت آزاد `8080` روی سیستم میزبان  

---

## ۳) ساخت و اجرای سرویس‌ها

```bash
docker compose up --build -d
```

### مشاهده‌ی کانتینرها و ایمیج‌ها
```bash
docker image ls
docker container ls
docker compose ps
```
![img.png](img.png)
![img_1.png](img_1.png)
![img_2.png](img_2.png)


---

## ۴) تست اولیه

- مرورگر یا :  
  `http://localhost:8080/`  

- خروجی نمونه:  
  ```
  Hello from backend container: <hostname>
  ```
  ![img_3.png](img_3.png)

---

## ۵) تست CRUD

### ایجاد (Create)
```bash
curl -X POST http://localhost:8080/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"first task"}'
```
![img_4.png](img_4.png)

### خواندن (Read)
```bash
curl http://localhost:8080/tasks
```
![img_5.png](img_5.png)

### حذف (Delete)
```bash
curl -X DELETE http://localhost:8080/tasks/<id>
```
![img_6.png](img_6.png)
سپس با خواندن لیست تسک ها میبینیم که تسک مورد نظر پاک شده است:
![img_7.png](img_7.png)


---

## ۶) مقیاس‌پذیری و Load Balancing

### افزایش تعداد Backend
```bash
docker compose up -d --scale backend=3
docker compose ps
```
![img_8.png](img_8.png)
![img_9.png](img_9.png)

### مشاهده‌ی توزیع درخواست‌ها
```bash
for i in {1..10}; do curl -s http://localhost:8080/tasks | jq -r .container; done
```
![img_10.png](img_10.png)


---

## ۷) تست فشار (Load Test)

با ابزار ApacheBench:

```bash
ab -n 500 -c 20 http://localhost:8080/tasks/
```
![img_11.png](img_11.png)

همزمان وضعیت کانتینرها:

```bash
docker stats --no-stream
```
![img_12.png](img_12.png)

---

## ۸) Stateless بودن

### تعریف  
سرویس **Stateless** یعنی برای هر درخواست به وضعیت محلی سرویس نیازی ندارد و داده‌ها در پایگاه داده یا سرویس جداگانه ذخیره می‌شوند.  

### آزمایش  
۱. چند Task ایجاد کنید.  
۲. همه‌ی کانتینرهای backend را متوقف کنید:  
   ```bash
   docker compose up -d --scale backend=0
   ```  
۳. مجدد backendها را بالا بیاورید:  
   ```bash
   docker compose up -d --scale backend=3
   ```  
۴. دوباره Taskها را بخوانید (`GET /tasks`). داده‌ها هنوز موجود هستند.  

![img_13.png](img_13.png)
---

## ۹) پاسخ پرسش‌ها

۱. **Stateless چیست و چگونه در این آزمایش استفاده شد؟**  
   سرویس‌های backend هیچ داده‌ای را روی دیسک خود نگه نمی‌دارند و فقط مسئول پردازش درخواست هستند. داده‌ها روی MongoDB (با Volume) ذخیره می‌شوند. بنابراین با حذف و اضافه شدن replicaها هیچ داده‌ای از بین نمی‌رود.  

۲. **کنترل فشار روی backend چگونه انجام شد؟**  
   با افزایش تعداد Replicaها (مقیاس افقی) و توزیع بار توسط Nginx. همچنین می‌توان از مکانیزم‌های دیگر مثل caching یا محدودسازی نرخ استفاده کرد.  

---



</div>