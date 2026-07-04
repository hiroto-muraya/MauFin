package com.maufin.app.repository;

import com.maufin.app.model.Mountain;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class MountainRepository {

    private static final List<Mountain> MOUNTAINS = List.of(
            new Mountain(
                    "takao", "高尾山", "関東", 599, "初級",
                    "都心からアクセスしやすく、初心者や家族連れにも人気の山。ケーブルカーやリフトも利用できるため、気軽に登山を楽しめる。",
                    35.6255, 139.2432
            ),
            new Mountain(
                    "tsukuba", "筑波山", "関東", 877, "初級",
                    "西の富士、東の筑波と称される日本百名山のひとつ。ロープウェイやケーブルカーがあり、初心者でも山頂からの眺望を楽しめる。",
                    36.2260, 140.1077
            ),
            new Mountain(
                    "oyama", "大山", "関東", 1252, "中級",
                    "神奈川県を代表する信仰の山。登山道は整備されているが、区間によっては岩場や急登もあり中級者向け。",
                    35.4497, 139.2377
            )
    );

    public List<Mountain> findAll() {
        return MOUNTAINS;
    }

    public Optional<Mountain> findById(String id) {
        return MOUNTAINS.stream()
                .filter(m -> m.id().equals(id))
                .findFirst();
    }
}