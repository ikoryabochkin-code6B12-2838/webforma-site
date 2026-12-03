package ru.webforma.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.InputMethodManager;
import android.content.Context;
import android.widget.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private static final String BASE = "https://webforma-site.ikoryabochkin.workers.dev";
    private static final int BG = Color.rgb(16,17,15), PANEL = Color.rgb(25,27,23),
        PANEL2 = Color.rgb(34,37,30), LINE = Color.rgb(48,51,43),
        TEXT = Color.rgb(244,245,239), MUTED = Color.rgb(163,166,155),
        ACCENT = Color.rgb(197,255,80), INK = Color.rgb(16,17,15);
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private LinearLayout root, header, content, nav;
    private ScrollView scroll;
    private int currentTab = 0;
    private EditText nameInput, telegramInput, detailsInput;
    private Spinner typeSpinner;
    private TextView formStatus;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(BG);
        getWindow().setNavigationBarColor(BG);
        getWindow().getDecorView().setSystemUiVisibility(0);
        buildShell();
        showTab(state == null ? 0 : state.getInt("tab", 0));
    }

    private int dp(float v) { return (int)(v * getResources().getDisplayMetrics().density + .5f); }
    private GradientDrawable shape(int color, int stroke, int radius) {
        GradientDrawable d = new GradientDrawable(); d.setColor(color); d.setCornerRadius(dp(radius));
        if (stroke != 0) d.setStroke(dp(1), stroke); return d;
    }
    private TextView text(String value, int size, int color, boolean bold) {
        TextView t = new TextView(this); t.setText(value); t.setTextSize(size); t.setTextColor(color);
        t.setFontFeatureSettings("kern"); t.setTypeface(Typeface.create("sans-serif", bold ? Typeface.BOLD : Typeface.NORMAL));
        return t;
    }
    private LinearLayout column() { LinearLayout l=new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); return l; }
    private LinearLayout row() { LinearLayout l=new LinearLayout(this); l.setOrientation(LinearLayout.HORIZONTAL); l.setGravity(Gravity.CENTER_VERTICAL); return l; }
    private LinearLayout.LayoutParams lp(int w,int h) { return new LinearLayout.LayoutParams(w<0?w:dp(w),h<0?h:dp(h)); }
    private void pad(View v,int a,int b,int c,int d) { v.setPadding(dp(a),dp(b),dp(c),dp(d)); }
    private void gap(LinearLayout box,int h) { View v=new View(this); box.addView(v,lp(1,h)); }

    private void buildShell() {
        root=column(); root.setBackgroundColor(BG);
        header=row(); pad(header,20,8,16,8);
        TextView brand=text("ВЕБ/ФОРМА.",19,ACCENT,true);
        header.addView(brand,new LinearLayout.LayoutParams(0,dp(48),1));
        TextView share=text("↗",24,TEXT,true); share.setGravity(Gravity.CENTER);
        share.setBackground(shape(PANEL2,LINE,14)); header.addView(share,lp(44,42));
        share.setOnClickListener(v->shareApp());
        root.addView(header,lp(-1,60));
        scroll=new ScrollView(this); scroll.setFillViewport(true); scroll.setClipToPadding(false);
        content=column(); pad(content,20,10,20,28); scroll.addView(content);
        root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        nav=row(); nav.setBackgroundColor(Color.rgb(20,22,18)); nav.setElevation(dp(12)); pad(nav,8,7,8,8);
        root.addView(nav,lp(-1,70)); setContentView(root);
    }

    private void showTab(int tab) {
        currentTab=tab; content.removeAllViews(); nav.removeAllViews(); scroll.scrollTo(0,0);
        String[] labels={"Главная","Работы","Заявка","Профиль"};
        String[] icons={"⌂","▦","＋","◉"};
        for(int i=0;i<labels.length;i++){
            final int index=i; LinearLayout item=column(); item.setGravity(Gravity.CENTER);
            boolean active=i==tab;
            TextView ico=text(icons[i],22,active?ACCENT:MUTED,true); ico.setGravity(Gravity.CENTER);
            TextView label=text(labels[i],10,active?ACCENT:MUTED,active); label.setGravity(Gravity.CENTER);
            item.addView(ico); item.addView(label);
            item.setBackground(shape(active?Color.rgb(37,44,27):Color.TRANSPARENT,0,13));
            LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(0,-1,1); p.setMargins(dp(3),0,dp(3),0); nav.addView(item,p);
            item.setOnClickListener(v->showTab(index));
        }
        if(tab==0) homeScreen(); else if(tab==1) portfolioScreen(); else if(tab==2) requestScreen(); else profileScreen();
    }

    private void title(String eyebrow,String heading,String description) {
        TextView e=text(eyebrow.toUpperCase(),11,ACCENT,true); e.setLetterSpacing(.12f); content.addView(e); gap(content,12);
        TextView h=text(heading,31,TEXT,true); h.setLetterSpacing(-.045f); content.addView(h); gap(content,9);
        TextView d=text(description,14,MUTED,false); d.setLineSpacing(dp(4),1f); content.addView(d); gap(content,22);
    }
    private LinearLayout card() {
        LinearLayout c=column(); pad(c,18,18,18,18); c.setBackground(shape(PANEL,LINE,18));
        LinearLayout.LayoutParams p=lp(-1,-2); p.bottomMargin=dp(12); content.addView(c,p); return c;
    }
    private TextView button(String label, boolean primary) {
        TextView b=text(label,14,primary?INK:TEXT,true); b.setGravity(Gravity.CENTER);
        b.setBackground(shape(primary?ACCENT:PANEL2,primary?ACCENT:LINE,12)); pad(b,16,14,16,14); return b;
    }
    private void homeScreen() {
        TextView tag=text("●  DIGITAL STUDIO",11,ACCENT,true); tag.setLetterSpacing(.13f); content.addView(tag); gap(content,20);
        TextView h=text("Сайты, которые\nработают на тебя.",38,TEXT,true); h.setLetterSpacing(-.055f); h.setLineSpacing(dp(-2),1f); content.addView(h); gap(content,14);
        TextView desc=text("Создаём современные сайты для бизнеса, проектов и сильных идей. Продуманный дизайн, скорость и удобство.",15,MUTED,false);
        desc.setLineSpacing(dp(5),1f); content.addView(desc); gap(content,22);
        TextView cta=button("Обсудить проект  →",true); content.addView(cta,lp(-1,52)); cta.setOnClickListener(v->showTab(2)); gap(content,12);
        TextView work=button("Смотреть портфолио",false); content.addView(work,lp(-1,50)); work.setOnClickListener(v->showTab(1)); gap(content,28);
        LinearLayout stats=row(); stats.setBackground(shape(PANEL,LINE,16)); pad(stats,14,17,14,17);
        stat(stats,"01","Дизайн"); stat(stats,"02","Разработка"); stat(stats,"03","Запуск");
        content.addView(stats,lp(-1,82)); gap(content,26);
        TextView sub=text("ЧТО МЫ ДЕЛАЕМ",11,ACCENT,true); content.addView(sub); gap(content,12);
        featureCard("✳","Сайты под ключ","От идеи и структуры до готового адаптивного сайта.");
        featureCard("▧","Интернет-магазины","Удобная витрина и понятный путь к заказу.");
        featureCard("⌘","Автоматизация","Связываем сайт с нужными сервисами и процессами.");
    }
    private void stat(LinearLayout parent,String n,String label){
        LinearLayout box=column(); TextView a=text(n,18,ACCENT,true); TextView b=text(label,11,MUTED,false);
        box.addView(a); box.addView(b); parent.addView(box,new LinearLayout.LayoutParams(0,-2,1));
    }
    private void featureCard(String icon,String name,String detail){
        LinearLayout c=card(); TextView i=text(icon,22,ACCENT,true); c.addView(i); gap(c,9);
        c.addView(text(name,18,TEXT,true)); gap(c,6); TextView d=text(detail,13,MUTED,false); d.setLineSpacing(dp(3),1f); c.addView(d);
    }

    private void portfolioScreen() {
        title("Избранные проекты","Наши работы","Несколько примеров того, как идеи превращаются в цифровые продукты.");
        TextView loading=text("Загружаем портфолио…",13,MUTED,false); content.addView(loading);
        io.execute(()->{
            try {
                JSONObject data=request("GET","/api/portfolio",null); JSONArray items=data.optJSONArray("items");
                runOnUiThread(()->{
                    content.removeView(loading);
                    if(items==null||items.length()==0){TextView empty=text("Пока здесь нет опубликованных проектов.",14,MUTED,false);content.addView(empty);return;}
                    for(int i=0;i<items.length();i++){
                        JSONObject item=items.optJSONObject(i); if(item==null)continue;
                        String name=item.optString("title","Проект"), category=item.optString("category",""), description=item.optString("description",""), url=item.optString("project_url","");
                        LinearLayout c=card();
                        TextView mark=text(String.format("%02d",i+1)+"  /  WEB PROJECT",10,ACCENT,true); mark.setLetterSpacing(.1f); c.addView(mark); gap(c,13);
                        TextView n=text(name,23,TEXT,true); n.setLetterSpacing(-.03f); c.addView(n); gap(c,5);
                        c.addView(text(category.toUpperCase(),10,ACCENT,true)); gap(c,10);
                        TextView ds=text(description,13,MUTED,false); ds.setLineSpacing(dp(4),1f); c.addView(ds);
                        if(url.startsWith("https://")){
                            gap(c,15); TextView open=button("Открыть проект  ↗",false); c.addView(open,lp(-1,46));
                            open.setOnClickListener(v->openUrl(url));
                        }
                    }
                });
            } catch(Exception e){runOnUiThread(()->{loading.setText("Не удалось загрузить проекты. Проверь подключение к интернету.");});}
        });
    }

    private void requestScreen() {
        title("Начнём с идеи","Расскажите о проекте","Заполните короткую форму — заявка попадёт нашей команде, и мы сможем связаться с вами в Telegram.");
        LinearLayout form=card();
        nameInput=field(form,"Как к вам обращаться","Например, Алексей");
        telegramInput=field(form,"Ваш Telegram","@username");
        TextView label=text("ТИП ПРОЕКТА",10,MUTED,true); label.setLetterSpacing(.1f); form.addView(label); gap(form,8);
        typeSpinner=new Spinner(this);
        String[] types={"Лендинг","Корпоративный сайт","Интернет-магазин","Дизайн / редизайн","Другое"};
        ArrayAdapter<String> adapter=new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,types);
        typeSpinner.setAdapter(adapter); typeSpinner.setBackground(shape(BG,LINE,10)); pad(typeSpinner,8,4,8,4); form.addView(typeSpinner,lp(-1,48)); gap(form,15);
        TextView detailsLabel=text("ОПИШИТЕ ЗАДАЧУ",10,MUTED,true); detailsLabel.setLetterSpacing(.1f); form.addView(detailsLabel); gap(form,8);
        detailsInput=new EditText(this); detailsInput.setTextColor(TEXT); detailsInput.setHintTextColor(MUTED); detailsInput.setHint("Что нужно сделать? Какие функции важны?"); detailsInput.setTextSize(14);
        detailsInput.setGravity(Gravity.TOP|Gravity.START); detailsInput.setMinLines(4); detailsInput.setPadding(dp(13),dp(13),dp(13),dp(13)); detailsInput.setBackground(shape(BG,LINE,10));
        form.addView(detailsInput,lp(-1,118)); gap(form,16);
        TextView send=button("Отправить заявку  →",true); form.addView(send,lp(-1,50));
        formStatus=text("Ответим в Telegram после получения заявки.",11,MUTED,false); form.addView(formStatus); gap(form,4);
        send.setOnClickListener(v->submitLead(send));
    }
    private EditText field(LinearLayout parent,String label,String hint){
        TextView l=text(label.toUpperCase(),10,MUTED,true); l.setLetterSpacing(.1f); parent.addView(l); gap(parent,8);
        EditText e=new EditText(this); e.setSingleLine(true); e.setTextSize(14); e.setTextColor(TEXT); e.setHintTextColor(MUTED); e.setHint(hint);
        e.setPadding(dp(13),dp(11),dp(13),dp(11)); e.setBackground(shape(BG,LINE,10)); parent.addView(e,lp(-1,48)); gap(parent,15); return e;
    }
    private void submitLead(TextView send){
        String name=nameInput.getText().toString().trim(), tg=telegramInput.getText().toString().trim(),
            type=String.valueOf(typeSpinner.getSelectedItem()), details=detailsInput.getText().toString().trim();
        if(name.isEmpty()||tg.isEmpty()||details.isEmpty()){formStatus.setTextColor(Color.rgb(240,150,125));formStatus.setText("Заполните все поля, пожалуйста.");return;}
        try{
            JSONObject body=new JSONObject(); body.put("name",name);body.put("telegram",tg);body.put("type",type);body.put("details",details);body.put("website","");
            send.setEnabled(false);send.setText("Отправляем…");formStatus.setTextColor(MUTED);formStatus.setText("Пожалуйста, подождите.");
            io.execute(()->{
                try{
                    JSONObject result=request("POST","/api/lead",body);
                    runOnUiThread(()->{
                        send.setEnabled(true);send.setText("Отправить заявку  →");
                        formStatus.setTextColor(ACCENT);
                        formStatus.setText(result.optBoolean("telegramSent")?"Заявка отправлена! Мы скоро свяжемся.":"Заявка сохранена! Спасибо.");
                        nameInput.setText("");telegramInput.setText("");detailsInput.setText("");
                        ((InputMethodManager)getSystemService(Context.INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(detailsInput.getWindowToken(),0);
                    });
                }catch(Exception e){runOnUiThread(()->{send.setEnabled(true);send.setText("Отправить заявку  →");formStatus.setTextColor(Color.rgb(240,150,125));formStatus.setText(e.getMessage()==null?"Не удалось отправить. Попробуйте ещё раз.":e.getMessage());});}
            });
        }catch(Exception ignored){}
    }

    private void profileScreen() {
        title("ТВОЁ ПРОСТРАНСТВО","Профиль","Быстрый доступ к аккаунту и контактам ВЕБ/ФОРМА.");
        LinearLayout c=card(); TextView avatar=text("В/",25,INK,true); avatar.setGravity(Gravity.CENTER); avatar.setBackground(shape(ACCENT,0,18)); c.addView(avatar,lp(58,58)); gap(c,15);
        c.addView(text("Добро пожаловать!",21,TEXT,true)); gap(c,7);
        TextView note=text("Войдите на сайте, чтобы пользоваться личным кабинетом и настройками аккаунта.",13,MUTED,false); note.setLineSpacing(dp(4),1f); c.addView(note); gap(c,17);
        TextView account=button("Открыть личный кабинет  ↗",true); c.addView(account,lp(-1,48)); account.setOnClickListener(v->openUrl(BASE+"/#home"));
        gap(content,5);
        actionCard("✉","Написать в Telegram","Связаться с командой",()->openUrl("https://t.me/webformasitebot"));
        actionCard("⌘","О ВЕБ/ФОРМА","Посмотреть полную версию сайта",()->openUrl(BASE));
        actionCard("↗","Поделиться приложением","Отправить ссылку друзьям",this::shareApp);
        TextView version=text("ВЕБ/ФОРМА.  •  Версия 1.1",11,MUTED,false); version.setGravity(Gravity.CENTER); content.addView(version); gap(content,12);
    }
    private void actionCard(String icon,String title,String subtitle,Runnable action){
        LinearLayout c=card(); c.setOrientation(LinearLayout.HORIZONTAL); c.setGravity(Gravity.CENTER_VERTICAL);
        TextView ic=text(icon,21,ACCENT,true); ic.setGravity(Gravity.CENTER); ic.setBackground(shape(PANEL2,LINE,12)); c.addView(ic,lp(48,48));
        LinearLayout words=column(); pad(words,13,0,0,0); words.addView(text(title,15,TEXT,true)); gap(words,4); words.addView(text(subtitle,11,MUTED,false));
        c.addView(words,new LinearLayout.LayoutParams(0,-2,1)); TextView arrow=text("›",25,MUTED,false); c.addView(arrow);
        c.setOnClickListener(v->action.run());
    }

    private JSONObject request(String method,String path,JSONObject body)throws Exception{
        HttpURLConnection c=(HttpURLConnection)new URL(BASE+path).openConnection(); c.setRequestMethod(method); c.setConnectTimeout(12000); c.setReadTimeout(12000);
        c.setRequestProperty("Accept","application/json");
        if(body!=null){c.setDoOutput(true);c.setRequestProperty("Content-Type","application/json; charset=utf-8");try(OutputStream out=c.getOutputStream()){out.write(body.toString().getBytes(StandardCharsets.UTF_8));}}
        int code=c.getResponseCode(); InputStream in=code>=200&&code<300?c.getInputStream():c.getErrorStream();
        ByteArrayOutputStream bytes=new ByteArrayOutputStream(); if(in!=null){byte[] buf=new byte[4096];int n;while((n=in.read(buf))!=-1)bytes.write(buf,0,n);in.close();}
        String response=new String(bytes.toByteArray(),StandardCharsets.UTF_8);c.disconnect();
        JSONObject json=new JSONObject(response.isEmpty()?"{}":response);
        if(code<200||code>=300)throw new Exception(json.optString("error","Ошибка сервера ("+code+")"));
        return json;
    }
    private void openUrl(String url){try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));}catch(Exception e){Toast.makeText(this,"Не удалось открыть ссылку",Toast.LENGTH_SHORT).show();}}
    private void shareApp(){
        Intent send=new Intent(Intent.ACTION_SEND);send.setType("text/plain");
        send.putExtra(Intent.EXTRA_TEXT,"ВЕБ/ФОРМА. — современные сайты\n"+BASE);
        startActivity(Intent.createChooser(send,"Поделиться ВЕБ/ФОРМА"));
    }
    @Override protected void onSaveInstanceState(Bundle out){out.putInt("tab",currentTab);super.onSaveInstanceState(out);}
    @Override public void onBackPressed(){if(currentTab!=0)showTab(0);else super.onBackPressed();}
    @Override protected void onDestroy(){io.shutdown();super.onDestroy();}
}