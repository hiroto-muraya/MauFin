package com.maufin.app.form;

public enum ElevationRange {

    UNDER_1000("1000m未満") {
        @Override
        public boolean matches(int elevation) {
            return elevation < 1000;
        }
    },
    FROM_1000_TO_2000("1000〜2000m") {
        @Override
        public boolean matches(int elevation) {
            return elevation >= 1000 && elevation <= 2000;
        }
    },
    OVER_2000("2000m以上") {
        @Override
        public boolean matches(int elevation) {
            return elevation > 2000;
        }
    };

    private final String label;

    ElevationRange(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public abstract boolean matches(int elevation);
}