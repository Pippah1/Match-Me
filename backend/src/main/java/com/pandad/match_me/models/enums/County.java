package com.pandad.match_me.models.enums;

import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;

public enum County {
    SAAREMAA(58.0583, 22.5200),
    HIIUMAA(58.8600, 22.4800),
    HARJUMAA(59.4339, 24.7281),
    RAPLAMAA(58.9990, 24.7283),
    PÄRNUMAA(58.3833, 24.5000),
    LÄÄNE_VIRUMAA(59.2833, 26.3500),
    IDA_VIRUMAA(59.3333, 27.0000),
    TARTUMAA(58.3776, 26.7290),
    JÕGEVAMAA(58.7500, 26.4333),
    VÕRUMAA(57.8333, 27.0000),
    VILJANDIMAA(58.3667, 25.5833),
    JÄRVAMAA(58.9833, 25.5667),
    PÕLVAMAA(57.8833, 26.8167),
    LÄÄNEMAA(58.9833, 23.5333),
    VALGAMAA(57.7833, 26.0333);

    private final double latitude;
    private final double longitude;

    County(double latitude, double longitude) {
        this.latitude = latitude;
        this.longitude = longitude;
    }

    public Point getPoint() {
        GeometryFactory gf = new GeometryFactory(new PrecisionModel(), 4326);
        return gf.createPoint(new Coordinate(this.longitude, this.latitude));
    }
}