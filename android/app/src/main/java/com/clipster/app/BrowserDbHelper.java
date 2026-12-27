package com.clipster.app;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

import java.util.ArrayList;
import java.util.List;

public class BrowserDbHelper extends SQLiteOpenHelper {

    public static class HistoryEntry {
        public final long id;
        public final String url;
        public final String title;
        public final long visitedAt;
        public final String sessionId;

        public HistoryEntry(long id, String url, String title, long visitedAt, String sessionId) {
            this.id = id;
            this.url = url;
            this.title = title;
            this.visitedAt = visitedAt;
            this.sessionId = sessionId;
        }
    }

    public BrowserDbHelper(Context context) {
        super(context, "browser_data.db", null, 2);
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL(
            "CREATE TABLE history (" +
            "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
            "url TEXT NOT NULL, " +
            "title TEXT, " +
            "visited_at INTEGER NOT NULL, " +
            "session_id TEXT)"
        );
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        if (oldVersion < 2) {
            db.execSQL("ALTER TABLE history ADD COLUMN session_id TEXT");
        }
    }

    public void insertVisit(String url, String title, String sessionId) {
        ContentValues values = new ContentValues();
        values.put("url", url);
        values.put("title", title);
        values.put("visited_at", System.currentTimeMillis());
        values.put("session_id", sessionId);
        getWritableDatabase().insert("history", null, values);
    }

    public List<HistoryEntry> getAllVisits() {
        List<HistoryEntry> list = new ArrayList<>();
        Cursor cursor = getReadableDatabase().rawQuery(
            "SELECT id, url, title, visited_at, session_id FROM history ORDER BY visited_at DESC LIMIT 50",
            null
        );
        try {
            while (cursor.moveToNext()) {
                list.add(new HistoryEntry(
                    cursor.getLong(0),
                    cursor.getString(1),
                    cursor.isNull(2) ? "" : cursor.getString(2),
                    cursor.getLong(3),
                    cursor.isNull(4) ? null : cursor.getString(4)
                ));
            }
        } finally {
            cursor.close();
        }
        return list;
    }
}
