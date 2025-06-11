// to get current year
// function getYear() {
//     var currentDate = new Date();
//     var currentYear = currentDate.getFullYear();
//     document.querySelector("#displayYear").innerHTML = currentYear;
// }

// getYear();

//service section owl carousel
$(".service_owl-carousel").owlCarousel({
    autoplay: true,
    center: true,
    nav: true,
    loop: true,
    margin: 0,
    responsive: {
        0: {
            items: 1
        },
        768: {
            items: 3,
        },
        991: {
            items: 3
        }
    }
});

// owl carousel slider js
var owl = $('.portfolio_carousel').owlCarousel({
    loop: true,
    margin: 15,
    dots: false,
    center: true,
    autoplay: true,
    navText: [
        '<i class="fa fa-arrow-left" aria-hidden="true"></i>',
        '<i class="fa fa-arrow-right" aria-hidden="true"></i>'
    ],
    autoplayHoverPause: true,
    responsive: {
        0: {
            center: false,
            items: 1,
            margin: 0
        },
        576: {
            items: 2
        },
        991: {
            center: true,
            items: 3
        }
    }
})


// owl.owlcarousel2_filter

$('.owl-filter-bar').on('click', '.item', function (e) {
    var $items = $('.owl-filter-bar a')
    var $item = $(this);
    var filter = $item.data('owl-filter')
    $items.removeClass("active");
    $item.addClass("active");
    owl.owlcarousel2_filter(filter);

    e.preventDefault();
})
/** google_map js **/
function myMap() {
    var mapProp = {
        center: new google.maps.LatLng(40.712775, -74.005973),
        zoom: 18,
    };
    var map = new google.maps.Map(document.getElementById("googleMap"), mapProp);
}

// nice select
$(document).ready(function () {
    $('select').niceSelect();
});

let slideIndex = 0;
const testimonialInterval = 8000; // Change testimonial every 5 seconds

function showTestimonials() {
  const testimonials = document.getElementsByClassName("testimonial");
  const dots = document.getElementsByClassName("dot");
  
  // Remove active class from all testimonials and dots
  for (let i = 0; i < testimonials.length; i++) {
    testimonials[i].classList.remove("active");
    dots[i].classList.remove("active");
  }
  
  // Increment slide index
  slideIndex++;
  if (slideIndex > testimonials.length) {
    slideIndex = 1;
  }
  
  // Show current testimonial and activate corresponding dot
  testimonials[slideIndex - 1].classList.add("active");
  dots[slideIndex - 1].classList.add("active");
}

// Initialize testimonials rotation
document.addEventListener("DOMContentLoaded", function() {
  // Show first testimonial immediately
  document.getElementsByClassName("testimonial")[0].classList.add("active");
  document.getElementsByClassName("dot")[0].classList.add("active");
  
  // Start rotation
  setInterval(showTestimonials, testimonialInterval);
  
  // Add click handlers for dots
  const dots = document.getElementsByClassName("dot");
  for (let i = 0; i < dots.length; i++) {
    dots[i].addEventListener("click", function() {
      slideIndex = i;
      showTestimonials();
    });
  }
});