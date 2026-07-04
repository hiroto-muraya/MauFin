package com.maufin.app.controller;

import com.maufin.app.form.ElevationRange;
import com.maufin.app.form.SearchForm;
import com.maufin.app.model.Mountain;
import com.maufin.app.repository.MountainRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Controller
public class MountainController {

    private static final List<String> REGIONS = List.of("関東", "甲信越", "関西");
    private static final List<String> DIFFICULTIES = List.of("初級", "中級", "上級");

    private final MountainRepository mountainRepository;

    public MountainController(MountainRepository mountainRepository) {
        this.mountainRepository = mountainRepository;
    }

    @GetMapping("/")
    public String index(Model model) {
        model.addAttribute("searchForm", new SearchForm());
        model.addAttribute("regionList", REGIONS);
        model.addAttribute("difficultyList", DIFFICULTIES);
        model.addAttribute("elevationList", elevationOptions());
        return "top";
    }

    @GetMapping("/search")
    public String search(@ModelAttribute SearchForm searchForm, Model model) {
        List<Mountain> filtered = mountainRepository.findAll().stream()
                .filter(m -> isBlank(searchForm.getRegion()) || m.region().equals(searchForm.getRegion()))
                .filter(m -> isBlank(searchForm.getDifficulty()) || m.difficulty().equals(searchForm.getDifficulty()))
                .filter(m -> matchesElevation(m.elevation(), searchForm.getElevation()))
                .toList();

        model.addAttribute("searchForm", searchForm);
        model.addAttribute("mountains", filtered);
        return "search-results";
    }

    @GetMapping("/mountains/{id}")
    public String detail(@PathVariable String id, Model model) {
        Mountain mountain = mountainRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "山が見つかりません: " + id));
        model.addAttribute("mountain", mountain);
        return "mountain-detail";
    }

    private Map<String, String> elevationOptions() {
        Map<String, String> options = new LinkedHashMap<>();
        Arrays.stream(ElevationRange.values())
                .forEach(range -> options.put(range.name(), range.getLabel()));
        return options;
    }

    private boolean isBlank(String value) {
        return value == null || value.isEmpty();
    }

    private boolean matchesElevation(int elevation, String rangeName) {
        if (isBlank(rangeName)) {
            return true;
        }
        try {
            return ElevationRange.valueOf(rangeName).matches(elevation);
        } catch (IllegalArgumentException e) {
            return true;
        }
    }
}